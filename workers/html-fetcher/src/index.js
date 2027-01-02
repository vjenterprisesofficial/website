/**
 * VJ Enterprises Digital Solutions — Safe HTML Fetcher Cloudflare Worker
 *
 * Allows the Free Website SEO Analyzer (hosted statically on GitHub Pages)
 * to retrieve public webpage HTML without browser CORS blocks or unsafe
 * third-party public proxies.
 *
 * Security guarantees:
 * - Strict CORS allowlist locked to VJ Enterprises origins (plus localhost dev).
 * - GET/OPTIONS only.
 * - SSRF protection: blocks private, loopback, link-local, metadata, multicast,
 *   reserved IPv4/IPv6 ranges, localhost, and non-HTTP(S) schemes.
 * - Manual redirect handling: every redirect target is re-validated for SSRF.
 * - Honest User-Agent: does NOT spoof browsers or bypass CAPTCHAs/WAF blocks.
 * - Streaming size cap (default 5 MB) and content-type check (HTML only).
 */

const DEFAULT_ALLOWED_ORIGINS = [
  'https://vjenterprisesdigitalsolutions.com',
  'https://www.vjenterprisesdigitalsolutions.com',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
];

const DEFAULT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const DEFAULT_MAX_REDIRECTS = 5;
const DEFAULT_TIMEOUT_MS = 12_000;
const USER_AGENT =
  'VJEnterprises-SEO-Analyzer/1.0 (+https://vjenterprisesdigitalsolutions.com/tools/free-seo-analyzer/)';

const BLOCKED_HOSTNAME_SUFFIXES = [
  '.local',
  '.localhost',
  '.internal',
  '.home.arpa',
  '.lan',
];

function getAllowedOrigins(env) {
  if (typeof env?.ALLOWED_ORIGINS === 'string' && env.ALLOWED_ORIGINS.trim()) {
    return env.ALLOWED_ORIGINS.split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean);
  }
  return DEFAULT_ALLOWED_ORIGINS;
}

function buildCorsHeaders(requestOrigin, allowedOrigins) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    headers['Access-Control-Allow-Origin'] = requestOrigin;
  }
  return headers;
}

function jsonResponse(payload, status, corsHeaders) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders,
    },
  });
}

function isBlockedIpv4(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;

  const [a, b] = nums;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8 private
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a === 192 && b === 0 && nums[2] === 2) return true; // TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isBlockedIpv6(hostname) {
  const raw = hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (!raw.includes(':')) return false;

  if (raw === '::' || raw === '::1') return true;
  if (raw.startsWith('fc') || raw.startsWith('fd')) return true; // unique local
  if (raw.startsWith('fe8') || raw.startsWith('fe9') || raw.startsWith('fea') || raw.startsWith('feb')) {
    return true; // link-local fe80::/10
  }
  if (raw.startsWith('ff')) return true; // multicast
  if (raw.includes('::ffff:')) {
    const v4Part = raw.split('::ffff:')[1];
    if (v4Part && /^\d+\.\d+\.\d+\.\d+$/.test(v4Part)) {
      return isBlockedIpv4(v4Part);
    }
    return true;
  }
  return false;
}

function validateTargetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { ok: false, message: 'Missing required "url" query parameter.' };
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    return { ok: false, message: 'URL exceeds the maximum supported length.' };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, message: 'Invalid URL format.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, message: 'Only http:// and https:// URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, message: 'URLs containing credentials are not permitted.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || BLOCKED_HOSTNAME_SUFFIXES.some((s) => hostname.endsWith(s))) {
    return { ok: false, message: 'Private or local hostnames cannot be fetched.' };
  }

  // Block raw IPv4 private/reserved ranges
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname) && isBlockedIpv4(hostname)) {
    return { ok: false, message: 'Private or reserved IPv4 addresses cannot be fetched.' };
  }

  // Block bracketed IPv6 private/reserved ranges
  if (hostname.startsWith('[') && isBlockedIpv6(hostname)) {
    return { ok: false, message: 'Private or reserved IPv6 addresses cannot be fetched.' };
  }

  // Reject single-label non-FQDN hostnames (e.g. http://intranet)
  if (!hostname.includes('.')) {
    return { ok: false, message: 'Please provide a valid public domain name.' };
  }

  return { ok: true, url: parsed.toString() };
}

async function readBodyWithLimit(response, maxBytes) {
  if (!response.body) {
    const text = await response.text();
    const bytes = new TextEncoder().encode(text).length;
    if (bytes > maxBytes) {
      return { ok: false, tooLarge: true, byteSize: bytes };
    }
    return { ok: true, text, byteSize: bytes };
  }

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return { ok: false, tooLarge: true, byteSize: total };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder('utf-8', { fatal: false }).decode(merged);
  return { ok: true, text, byteSize: total };
}

async function fetchPublicHtml(initialUrl, { maxBytes, maxRedirects, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let currentUrl = initialUrl;

  try {
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      const check = validateTargetUrl(currentUrl);
      if (!check.ok) {
        return {
          status: 400,
          payload: { ok: false, errorType: 'validation', message: check.message },
        };
      }

      const response = await fetch(check.url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
          'Accept-Language': 'en-US,en;q=0.9',
          'User-Agent': USER_AGENT,
        },
      });

      // Handle redirects manually so every destination passes SSRF validation
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          return {
            status: 502,
            payload: {
              ok: false,
              errorType: 'http',
              statusCode: response.status,
              message: `Server returned redirect HTTP ${response.status} without a Location header.`,
            },
          };
        }
        if (hop === maxRedirects) {
          return {
            status: 508,
            payload: {
              ok: false,
              errorType: 'http',
              statusCode: response.status,
              message: `Stopped after ${maxRedirects} redirects. Try uploading the HTML file or pasting the page source.`,
            },
          };
        }
        currentUrl = new URL(location, check.url).toString();
        continue;
      }

      // Honest handling of anti-bot challenges / WAF blocks
      const cfMitigated = (response.headers.get('cf-mitigated') || '').toLowerCase();
      if (
        cfMitigated === 'challenge' ||
        response.status === 401 ||
        response.status === 403 ||
        response.status === 429
      ) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'blocked',
            statusCode: response.status,
            finalUrl: check.url,
            message:
              `The target website blocked automated retrieval (HTTP ${response.status}${cfMitigated === 'challenge' ? ', bot challenge' : ''}). We respect site access controls and do not bypass bot protections. Please use Upload HTML File or Paste HTML Source to analyze the page.`,
          },
        };
      }

      if (!response.ok) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'http',
            statusCode: response.status,
            finalUrl: check.url,
            message: `The server responded with HTTP ${response.status} ${response.statusText || ''}. No SEO analysis was performed.`.trim(),
          },
        };
      }

      const contentType = response.headers.get('content-type') || '';
      const lowerType = contentType.toLowerCase();
      const isHtml =
        !lowerType || lowerType.includes('text/html') || lowerType.includes('application/xhtml+xml');

      if (!isHtml) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'not-html',
            contentType,
            finalUrl: check.url,
            message: `The URL returned "${contentType}" instead of HTML. Please provide a webpage URL, upload an .html file, or paste the HTML source.`,
          },
        };
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      if (contentLength > maxBytes) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'http',
            finalUrl: check.url,
            message: `The webpage HTML exceeds the ${(maxBytes / (1024 * 1024)).toFixed(0)} MB safety limit.`,
          },
        };
      }

      const body = await readBodyWithLimit(response, maxBytes);
      if (!body.ok && body.tooLarge) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'http',
            finalUrl: check.url,
            message: `The webpage HTML exceeds the ${(maxBytes / (1024 * 1024)).toFixed(0)} MB safety limit.`,
          },
        };
      }

      if (!body.text.trim()) {
        return {
          status: 200,
          payload: {
            ok: false,
            errorType: 'empty',
            finalUrl: check.url,
            message: 'The server returned an empty HTML document.',
          },
        };
      }

      return {
        status: 200,
        payload: {
          ok: true,
          finalUrl: check.url,
          statusCode: response.status,
          contentType,
          byteSize: body.byteSize,
          html: body.text,
        },
      };
    }

    return {
      status: 502,
      payload: { ok: false, errorType: 'network', message: 'Failed to retrieve HTML.' },
    };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return {
        status: 200,
        payload: {
          ok: false,
          errorType: 'timeout',
          message:
            'The target website timed out after 12 seconds. Try again or use Upload HTML File / Paste HTML Source.',
        },
      };
    }
    return {
      status: 200,
      payload: {
        ok: false,
        errorType: 'network',
        message: 'Could not connect to the target website. Please verify the URL or upload/paste the HTML instead.',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env) {
    const allowedOrigins = getAllowedOrigins(env);
    const requestOrigin = (request.headers.get('Origin') || '').replace(/\/+$/, '');
    const corsHeaders = buildCorsHeaders(requestOrigin, allowedOrigins);

    if (request.method === 'OPTIONS') {
      if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
        return new Response('Forbidden origin', { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'GET') {
      return jsonResponse(
        { ok: false, errorType: 'validation', message: 'Only GET requests are supported.' },
        405,
        corsHeaders
      );
    }

    // Reject browser requests originating from unauthorized domains
    if (requestOrigin && !allowedOrigins.includes(requestOrigin)) {
      return jsonResponse(
        { ok: false, errorType: 'blocked', message: 'Origin is not permitted to use this endpoint.' },
        403,
        corsHeaders
      );
    }

    const reqUrl = new URL(request.url);
    if (reqUrl.pathname === '/health') {
      return jsonResponse({ ok: true, service: 'vj-seo-html-fetcher' }, 200, corsHeaders);
    }

    if (reqUrl.pathname !== '/' && reqUrl.pathname !== '/fetch') {
      return jsonResponse(
        { ok: false, errorType: 'validation', message: 'Use GET /?url=https://example.com' },
        404,
        corsHeaders
      );
    }

    const targetParam = reqUrl.searchParams.get('url');
    const validated = validateTargetUrl(targetParam);
    if (!validated.ok) {
      return jsonResponse(
        { ok: false, errorType: 'validation', message: validated.message },
        400,
        corsHeaders
      );
    }

    const maxBytes = Number(env?.MAX_HTML_BYTES) || DEFAULT_MAX_BYTES;
    const maxRedirects = Number(env?.MAX_REDIRECTS) || DEFAULT_MAX_REDIRECTS;
    const timeoutMs = Number(env?.UPSTREAM_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

    const result = await fetchPublicHtml(validated.url, {
      maxBytes,
      maxRedirects,
      timeoutMs,
    });

    return jsonResponse(result.payload, result.status, corsHeaders);
  },
};
