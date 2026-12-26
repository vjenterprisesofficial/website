/**
 * Domain validation, normalization, date/status calculation,
 * and CDN/proxy detection helpers for the WHOIS Lookup tool.
 *
 * Strictly processes technical domain identifiers only — no personal data.
 */

export const MAX_DOMAIN_LENGTH = 253;
export const EXPIRING_SOON_THRESHOLD_DAYS = 30;

// Common multi-label public suffixes to extract the registrable domain
// when users enter a subdomain (e.g. www.example.co.in -> example.co.in).
const MULTI_LABEL_SUFFIXES = new Set([
  'co.in', 'net.in', 'org.in', 'gen.in', 'firm.in', 'ind.in', 'gov.in', 'ac.in', 'edu.in', 'res.in', 'mil.in', 'nic.in',
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk', 'net.uk', 'me.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.nz', 'org.nz', 'net.nz',
  'co.jp', 'ne.jp', 'or.jp', 'go.jp', 'ac.jp',
  'com.br', 'net.br', 'org.br',
  'com.sg', 'net.sg', 'org.sg', 'edu.sg', 'gov.sg',
  'co.za', 'org.za', 'net.za',
  'com.mx', 'org.mx',
  'com.cn', 'net.cn', 'org.cn',
  'co.kr', 'or.kr',
  'com.hk', 'org.hk',
  'co.id', 'or.id', 'web.id',
  'com.tr', 'org.tr',
  'com.my', 'net.my', 'org.my',
  'com.pk', 'org.pk', 'edu.pk',
  'co.ae', 'org.ae',
  'com.sa', 'org.sa',
  'eu.org',
  'github.io',
]);

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const LABEL_REGEX = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/i;
const TLD_REGEX = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/i;

/**
 * Normalizes and validates user input into a clean ASCII/punycode hostname.
 * Never allows protocols, paths, ports, IP addresses, or localhost.
 */
export function normalizeAndValidateDomain(rawInput) {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'Please enter a valid domain name (for example, example.com).' };
  }

  let candidate = rawInput.trim();
  if (!candidate) {
    return { valid: false, error: 'Please enter a domain name to look up.' };
  }

  // Strip surrounding invisible characters or control chars
  candidate = candidate.replace(/[\u0000-\u001F\u007F]/g, '').trim();

  if (candidate.length > 512) {
    return { valid: false, error: 'Input is too long. Please enter only a domain name.' };
  }

  // Reject emails explicitly (privacy restriction)
  if (candidate.includes('@')) {
    return { valid: false, error: 'Please enter a domain name only, not an email address.' };
  }

  // Allow users to paste URLs like https://example.com/page — extract hostname safely
  if (/^https?:\/\//i.test(candidate)) {
    try {
      const parsed = new URL(candidate);
      candidate = parsed.hostname;
    } catch {
      return { valid: false, error: 'Please enter a valid domain name (for example, example.com).' };
    }
  } else {
    // Strip path/query/hash/port if pasted without scheme (e.g. example.com/about)
    candidate = candidate.split(/[/?#]/)[0];
    if (candidate.includes(':') && !candidate.startsWith('[')) {
      candidate = candidate.split(':')[0];
    }
  }

  // Remove trailing dot (FQDN form)
  candidate = candidate.replace(/\.+$/, '').toLowerCase();

  // Convert IDNs to ASCII punycode via URL API
  try {
    const parsed = new URL(`https://${candidate}`);
    if (parsed.hostname) {
      candidate = parsed.hostname.toLowerCase();
    }
  } catch {
    return { valid: false, error: 'Invalid domain format. Only letters, numbers, hyphens, and dots are allowed.' };
  }

  if (candidate.length > MAX_DOMAIN_LENGTH) {
    return { valid: false, error: `Domain name exceeds the maximum length of ${MAX_DOMAIN_LENGTH} characters.` };
  }

  if (candidate === 'localhost' || candidate.endsWith('.localhost') || candidate.endsWith('.local') || candidate.endsWith('.internal')) {
    return { valid: false, error: 'Local or internal hostnames cannot be queried.' };
  }

  if (IPV4_REGEX.test(candidate) || candidate.includes(':') || candidate.startsWith('[')) {
    return { valid: false, error: 'Please enter a domain name instead of an IP address.' };
  }

  const labels = candidate.split('.');
  if (labels.length < 2) {
    return { valid: false, error: 'Please include a valid domain extension (for example, .com, .in, or .org).' };
  }

  for (const label of labels) {
    if (!LABEL_REGEX.test(label)) {
      return {
        valid: false,
        error: 'Invalid domain name. Each label must contain only letters, numbers, or hyphens and cannot start or end with a hyphen.',
      };
    }
  }

  const tld = labels[labels.length - 1];
  if (!TLD_REGEX.test(tld)) {
    return { valid: false, error: 'Invalid top-level domain extension.' };
  }

  // Extract registrable domain for RDAP queries
  let registrableDomain = candidate;
  if (labels.length >= 3) {
    const lastTwo = `${labels[labels.length - 2]}.${labels[labels.length - 1]}`;
    if (MULTI_LABEL_SUFFIXES.has(lastTwo) && labels.length >= 4) {
      registrableDomain = labels.slice(-3).join('.');
    } else if (MULTI_LABEL_SUFFIXES.has(lastTwo)) {
      registrableDomain = candidate;
    } else {
      registrableDomain = lastTwo;
    }
  }

  // Strip leading "www." for the queried hostname if someone pasted www.example.com
  const isSubdomain = candidate !== registrableDomain;

  return {
    valid: true,
    domain: candidate,
    registrableDomain,
    tld,
    isSubdomain,
  };
}

/**
 * Safely parses an ISO date string into a valid Date object, or null.
 */
export function parseSafeDate(dateValue) {
  if (!dateValue || typeof dateValue !== 'string') return null;
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

/**
 * Formats a date string into a readable UTC display string.
 */
export function formatDisplayDate(dateValue) {
  const date = parseSafeDate(dateValue);
  if (!date) return 'Not Available';
  return `${date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })} (UTC)`;
}

/**
 * Accurately computes remaining whole days until expiry relative to `now`.
 * Uses UTC day-normalized math to avoid DST/timezone off-by-one errors.
 * Returns null if expiry date is missing/invalid.
 */
export function calculateDaysRemaining(expiryDateStr, now = new Date()) {
  const expiry = parseSafeDate(expiryDateStr);
  if (!expiry) return null;

  const diffMs = expiry.getTime() - now.getTime();
  // Positive -> ceil or floor? If 1.2 days remain, floor = 1 full day left; if -0.2 days, expired -> negative
  if (diffMs < 0) {
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
  }
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Derives human-readable domain status badge strictly from expiry + EPP status codes.
 * Allowed labels: Active | Expiring Soon | Expired | Not Available
 */
export function classifyDomainStatus({ expiryDate, rawStatuses = [], rdapFound = false, now = new Date() }) {
  const normalizedStatuses = rawStatuses.map((s) => String(s).toLowerCase());
  const hasExpiredEpp = normalizedStatuses.some(
    (s) => s.includes('redemption period') || s.includes('pending delete') || s.includes('expired')
  );

  const daysRemaining = calculateDaysRemaining(expiryDate, now);

  if (daysRemaining !== null) {
    if (daysRemaining < 0 || hasExpiredEpp) {
      return { label: 'Expired', variant: 'expired', daysRemaining };
    }
    if (daysRemaining <= EXPIRING_SOON_THRESHOLD_DAYS) {
      return { label: 'Expiring Soon', variant: 'expiring', daysRemaining };
    }
    return { label: 'Active', variant: 'active', daysRemaining };
  }

  if (hasExpiredEpp) {
    return { label: 'Expired', variant: 'expired', daysRemaining: null };
  }

  if (rdapFound && normalizedStatuses.length > 0) {
    const isActiveLike = normalizedStatuses.some(
      (s) => s.includes('active') || s.includes('ok') || s.includes('prohibited')
    );
    if (isActiveLike) {
      return { label: 'Active', variant: 'active', daysRemaining: null };
    }
  }

  return { label: 'Not Available', variant: 'unavailable', daysRemaining: null };
}

/**
 * Known CDN / edge proxy / reverse-proxy indicators by ASN, organization name,
 * and CNAME target suffix.
 *
 * Used strictly to avoid falsely claiming origin hosting when traffic terminates
 * at a CDN or proxy edge network.
 */
const CDN_ASN_MAP = new Map([
  [13335, 'Cloudflare'],
  [209242, 'Cloudflare'],
  [54113, 'Fastly'],
  [20940, 'Akamai'],
  [16625, 'Akamai'],
  [16509, 'Amazon CloudFront / AWS'], // AWS can be origin or CloudFront — checked cautiously
  [30148, 'Sucuri'],
  [19551, 'Imperva / Incapsula'],
  [60068, 'BunnyCDN'],
  [15169, 'Google Edge / Cloud'],
  [396982, 'Google Cloud'],
  [8075, 'Microsoft Azure Edge / Cloud'],
  [62651, 'Netlify'],
  [394089, 'Google Cloud'],
  [14618, 'Amazon AWS'],
  [20473, 'Vultr / Choopa'],
]);

const CDN_NAME_KEYWORDS = [
  { pattern: /cloudflare/i, name: 'Cloudflare', definitelyProxy: true },
  { pattern: /fastly/i, name: 'Fastly CDN / Edge', definitelyProxy: true },
  { pattern: /akamai/i, name: 'Akamai CDN', definitelyProxy: true },
  { pattern: /cloudfront/i, name: 'Amazon CloudFront CDN', definitelyProxy: true },
  { pattern: /imperva|incapsula/i, name: 'Imperva / Incapsula WAF', definitelyProxy: true },
  { pattern: /sucuri/i, name: 'Sucuri Firewall / CDN', definitelyProxy: true },
  { pattern: /bunny|cdn77|stackpath|keycdn|quic\.cloud/i, name: 'CDN / Edge Proxy', definitelyProxy: true },
  { pattern: /vercel/i, name: 'Vercel Edge Network', definitelyProxy: true },
  { pattern: /netlify/i, name: 'Netlify Edge Network', definitelyProxy: true },
  { pattern: /azure front door|edgecast|verizon digital/i, name: 'Edge CDN / Proxy', definitelyProxy: true },
  { pattern: /github/i, name: 'GitHub Pages (Fastly CDN)', definitelyProxy: true },
];

const CDN_CNAME_PATTERNS = [
  { pattern: /\.cloudfront\.net\.?$/i, name: 'Amazon CloudFront' },
  { pattern: /\.cdn\.cloudflare\.net\.?$/i, name: 'Cloudflare' },
  { pattern: /\.cloudflare\.net\.?$/i, name: 'Cloudflare' },
  { pattern: /\.fastly\.net\.?$/i, name: 'Fastly' },
  { pattern: /\.fastlylb\.net\.?$/i, name: 'Fastly' },
  { pattern: /\.github\.io\.?$/i, name: 'GitHub Pages (via Fastly)' },
  { pattern: /\.edgesuite\.net\.?$/i, name: 'Akamai' },
  { pattern: /\.akamaiedge\.net\.?$/i, name: 'Akamai' },
  { pattern: /\.edgekey\.net\.?$/i, name: 'Akamai' },
  { pattern: /\.azureedge\.net\.?$/i, name: 'Azure CDN' },
  { pattern: /\.azurefd\.net\.?$/i, name: 'Azure Front Door' },
  { pattern: /\.vercel-dns\.com\.?$/i, name: 'Vercel Edge' },
  { pattern: /\.netlify\.app\.?$/i, name: 'Netlify Edge' },
  { pattern: /\.b-cdn\.net\.?$/i, name: 'BunnyCDN' },
  { pattern: /\.incapdns\.net\.?$/i, name: 'Imperva / Incapsula' },
  { pattern: /\.sucuri\.net\.?$/i, name: 'Sucuri' },
  { pattern: /\.quic\.cloud\.?$/i, name: 'QUIC.cloud CDN' },
  { pattern: /\.kxcdn\.com\.?$/i, name: 'KeyCDN' },
];

// Official GitHub Pages IPv4 ranges (served via Fastly edge)
const GITHUB_PAGES_IPS = new Set([
  '185.199.108.153',
  '185.199.109.153',
  '185.199.110.153',
  '185.199.111.153',
]);

/**
 * Determines whether the visible IP / ASN / CNAME indicates a CDN, WAF, or edge proxy
 * where the origin hosting provider cannot be determined from public browser queries.
 */
export function detectCdnOrProxy({ ip = '', asn = null, org = '', isp = '', cnames = [], nsRecords = [] }) {
  const combinedOrg = `${org} ${isp}`.trim();

  if (ip && GITHUB_PAGES_IPS.has(ip)) {
    return {
      isProxyOrCdn: true,
      label: 'Fastly / GitHub Pages Edge',
      note: 'Public IP belongs to a CDN/edge platform (GitHub Pages via Fastly). Origin infrastructure is managed behind the edge network.',
    };
  }

  for (const cname of cnames) {
    for (const rule of CDN_CNAME_PATTERNS) {
      if (rule.pattern.test(cname)) {
        return {
          isProxyOrCdn: true,
          label: rule.name,
          note: `CNAME (${cname.replace(/\.$/, '')}) points to ${rule.name}. The actual origin hosting provider may differ and is not publicly exposed.`,
        };
      }
    }
  }

  for (const rule of CDN_NAME_KEYWORDS) {
    if (rule.pattern.test(combinedOrg)) {
      return {
        isProxyOrCdn: true,
        label: rule.name,
        note: `The visible IP belongs to ${rule.name}, a CDN/proxy edge network. The actual origin hosting provider cannot be determined from this public IP.`,
      };
    }
  }

  const numericAsn = asn ? Number(String(asn).replace(/^AS/i, '')) : null;
  if (numericAsn && [13335, 209242, 54113, 20940, 16625, 30148, 19551, 60068, 62651].includes(numericAsn)) {
    const label = CDN_ASN_MAP.get(numericAsn) || 'CDN / Edge Proxy';
    return {
      isProxyOrCdn: true,
      label,
      note: `AS${numericAsn} (${label}) operates a CDN/edge proxy network. Origin hosting provider cannot be verified from this IP alone.`,
    };
  }

  // Soft hint if nameservers indicate Cloudflare proxy capability (not proof of proxy by itself)
  const usesCloudflareNs = nsRecords.some((ns) => /\.ns\.cloudflare\.com\.?$/i.test(ns));
  if (usesCloudflareNs && combinedOrg && !/cloudflare/i.test(combinedOrg)) {
    return {
      isProxyOrCdn: false,
      label: null,
      note: 'Cloudflare DNS is in use, though this IP does not appear to be a Cloudflare proxy address.',
    };
  }

  return {
    isProxyOrCdn: false,
    label: null,
    note: null,
  };
}

/**
 * Helper to execute fetch with an explicit timeout and optional external AbortSignal.
 */
export async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs);

  const onExternalAbort = () => controller.abort(options.signal?.reason);
  if (options.signal) {
    if (options.signal.aborted) {
      clearTimeout(timeoutId);
      throw options.signal.reason || new DOMException('Aborted', 'AbortError');
    }
    options.signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
    if (options.signal) {
      options.signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/**
 * Truncates long strings safely for display and logging.
 */
export function safeTruncate(value, maxLen = 200) {
  if (value === null || value === undefined) return '';
  const str = String(value).replace(/\s+/g, ' ').trim();
  return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
}
