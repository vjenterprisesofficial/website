import type { HtmlFetchResult } from '../types/seo';
import { validateWebsiteUrl } from './urlValidator';

export const MAX_HTML_BYTES = 5 * 1024 * 1024; // 5 MB client-side safety limit
const FETCH_TIMEOUT_MS = 12_000;

export interface ParsedHtmlResult {
  ok: boolean;
  doc?: Document;
  byteSize: number;
  error?: string;
}

export interface FileValidationResult {
  ok: boolean;
  error?: string;
}

/**
 * Computes UTF-8 byte length reliably across modern browsers and Node/jsdom.
 */
export function getUtf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
}

/**
 * Parses raw HTML safely using the browser's native DOMParser API.
 * Scripts are NOT executed and subresources (images, stylesheets, iframes) are NOT fetched.
 */
export function parseHtmlSafely(rawHtml: string): ParsedHtmlResult {
  if (typeof rawHtml !== 'string') {
    return { ok: false, byteSize: 0, error: 'HTML input must be text.' };
  }

  const trimmed = rawHtml.trim();
  if (!trimmed) {
    return { ok: false, byteSize: 0, error: 'No HTML content was provided to analyze.' };
  }

  const byteSize = getUtf8ByteLength(rawHtml);
  if (byteSize > MAX_HTML_BYTES) {
    return {
      ok: false,
      byteSize,
      error: `HTML source exceeds the 5 MB browser limit (${(byteSize / (1024 * 1024)).toFixed(2)} MB).`,
    };
  }

  // Reject inputs that clearly contain no HTML tags at all
  if (!/<[a-zA-Z][\s\S]*>/.test(trimmed)) {
    return {
      ok: false,
      byteSize,
      error: 'The provided input does not appear to contain valid HTML markup.',
    };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, 'text/html');
    if (!doc || !doc.documentElement) {
      return {
        ok: false,
        byteSize,
        error: 'The browser DOMParser could not build a document from the provided HTML.',
      };
    }
    return { ok: true, doc, byteSize };
  } catch {
    return {
      ok: false,
      byteSize,
      error: 'Failed to parse HTML document. Please check that the source is valid HTML.',
    };
  }
}

/**
 * Extracts visible body text without executing scripts or mutating the parsed Document.
 */
export function extractVisibleText(doc: Document): string {
  if (!doc.body) return '';

  const clone = doc.body.cloneNode(true) as HTMLElement;
  const nonVisibleSelectors = 'script, style, noscript, template, svg, iframe, object, embed, canvas, head';
  clone.querySelectorAll(nonVisibleSelectors).forEach((el) => el.remove());

  // Remove HTML comments
  const walker = doc.createTreeWalker(clone, 128 /* NodeFilter.SHOW_COMMENT */);
  const comments: Node[] = [];
  let current = walker.nextNode();
  while (current) {
    comments.push(current);
    current = walker.nextNode();
  }
  comments.forEach((node) => node.parentNode?.removeChild(node));

  // Ensure block-level separators preserve word boundaries
  clone.querySelectorAll('br, p, div, li, h1, h2, h3, h4, h5, h6, section, article, header, footer, td, th').forEach((el) => {
    el.appendChild(doc.createTextNode(' '));
  });

  const text = (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
  return text;
}

/**
 * Validates an uploaded file before reading it via the Browser File API.
 */
export function validateHtmlFile(file: File | null | undefined): FileValidationResult {
  if (!file) {
    return { ok: false, error: 'Please select an HTML file to upload.' };
  }

  const lowerName = file.name.toLowerCase();
  const hasHtmlExt = lowerName.endsWith('.html') || lowerName.endsWith('.htm') || lowerName.endsWith('.xhtml');
  const hasHtmlMime = file.type === '' || file.type === 'text/html' || file.type === 'application/xhtml+xml';

  if (!hasHtmlExt && !hasHtmlMime) {
    return {
      ok: false,
      error: 'Unsupported file type. Please upload a .html or .htm file.',
    };
  }

  if (file.size === 0) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  if (file.size > MAX_HTML_BYTES) {
    return {
      ok: false,
      error: `File is too large (${(file.size / (1024 * 1024)).toFixed(2)} MB). Maximum supported size is 5 MB.`,
    };
  }

  return { ok: true };
}

/**
 * Reads an uploaded HTML file safely using the Browser File API.
 */
export async function readHtmlFile(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsText(file, 'utf-8');
  });
}

const DEFAULT_HTML_FETCH_ENDPOINT =
  'https://vj-seo-html-fetcher.vjenterprises-official.workers.dev';

interface WorkerFetchResponse {
  ok: boolean;
  html?: string;
  finalUrl?: string;
  contentType?: string;
  byteSize?: number;
  statusCode?: number;
  errorType?: HtmlFetchResult['errorType'];
  message?: string;
}

function getConfiguredFetchEndpoint(override?: string): string {
  if (typeof override === 'string') return override.trim().replace(/\/+$/, '');
  const envUrl =
    (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_HTML_FETCH_ENDPOINT) ||
    (typeof process !== 'undefined' && process.env?.VITE_HTML_FETCH_ENDPOINT);
  if (typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return DEFAULT_HTML_FETCH_ENDPOINT;
}

/**
 * Attempts to retrieve a page's HTML.
 * - For same-origin URLs: fetches directly via browser fetch().
 * - For cross-origin URLs: uses your configured Cloudflare Worker endpoint
 *   (VITE_HTML_FETCH_ENDPOINT) if set; otherwise attempts direct CORS fetch.
 * - Never uses unsafe public CORS proxies.
 */
export async function fetchHtmlFromUrl(
  rawUrl: string,
  externalSignal?: AbortSignal,
  endpointOverride?: string
): Promise<HtmlFetchResult> {
  const validation = validateWebsiteUrl(rawUrl);
  if (!validation.valid || !validation.normalizedUrl) {
    return {
      ok: false,
      errorType: 'validation',
      message: validation.error ?? 'Invalid URL.',
    };
  }

  const workerEndpoint = !validation.isSameOrigin
    ? getConfiguredFetchEndpoint(endpointOverride)
    : '';

  const controller = new AbortController();
  let timedOut = false;

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', forwardAbort, { once: true });

  try {
    // 1. Cross-origin fetch through owner-controlled Cloudflare Worker
    if (workerEndpoint) {
      const proxyUrl = `${workerEndpoint}/?url=${encodeURIComponent(validation.normalizedUrl)}`;
      const response = await fetch(proxyUrl, {
        method: 'GET',
        credentials: 'omit',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      });

      let payload: WorkerFetchResponse;
      try {
        payload = (await response.json()) as WorkerFetchResponse;
      } catch {
        return {
          ok: false,
          errorType: 'network',
          statusCode: response.status,
          isSameOrigin: false,
          message: `The HTML fetch service returned an invalid response (HTTP ${response.status}). Please try uploading or pasting the HTML.`,
        };
      }

      if (!payload.ok || !payload.html) {
        return {
          ok: false,
          errorType: payload.errorType ?? (response.status === 403 ? 'blocked' : 'http'),
          statusCode: payload.statusCode ?? response.status,
          finalUrl: payload.finalUrl ?? validation.normalizedUrl,
          contentType: payload.contentType,
          isSameOrigin: false,
          message:
            payload.message ??
            'Could not retrieve HTML from the target website. Try uploading the HTML file or pasting the page source.',
        };
      }

      const byteSize = getUtf8ByteLength(payload.html);
      if (byteSize > MAX_HTML_BYTES) {
        return {
          ok: false,
          errorType: 'http',
          isSameOrigin: false,
          message: `The fetched HTML (${(byteSize / (1024 * 1024)).toFixed(2)} MB) exceeds the 5 MB browser limit.`,
        };
      }

      return {
        ok: true,
        html: payload.html,
        finalUrl: payload.finalUrl || validation.normalizedUrl,
        contentType: payload.contentType,
        isSameOrigin: false,
      };
    }

    // 2. Direct browser fetch (same-origin, or cross-origin when no Worker is configured)
    const response = await fetch(validation.normalizedUrl, {
      method: 'GET',
      mode: validation.isSameOrigin ? 'same-origin' : 'cors',
      credentials: 'omit',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1',
      },
    });

    if (!response.ok) {
      return {
        ok: false,
        errorType: 'http',
        statusCode: response.status,
        isSameOrigin: validation.isSameOrigin,
        message: `The server responded with HTTP ${response.status} ${response.statusText || ''}. No SEO analysis was generated because the page HTML could not be retrieved.`.trim(),
      };
    }

    const contentType = response.headers.get('content-type') ?? '';
    const isHtmlType =
      !contentType ||
      contentType.toLowerCase().includes('text/html') ||
      contentType.toLowerCase().includes('application/xhtml+xml');

    if (!isHtmlType) {
      return {
        ok: false,
        errorType: 'not-html',
        contentType,
        isSameOrigin: validation.isSameOrigin,
        message: `The URL returned "${contentType}" instead of HTML. Please provide a webpage URL, upload an .html file, or paste the HTML source.`,
      };
    }

    const html = await response.text();
    if (!html.trim()) {
      return {
        ok: false,
        errorType: 'empty',
        isSameOrigin: validation.isSameOrigin,
        message: 'The server returned an empty response body. No SEO analysis was performed.',
      };
    }

    const byteSize = getUtf8ByteLength(html);
    if (byteSize > MAX_HTML_BYTES) {
      return {
        ok: false,
        errorType: 'http',
        isSameOrigin: validation.isSameOrigin,
        message: `The fetched HTML (${(byteSize / (1024 * 1024)).toFixed(2)} MB) exceeds the 5 MB browser limit.`,
      };
    }

    return {
      ok: true,
      html,
      finalUrl: response.url || validation.normalizedUrl,
      contentType,
      isSameOrigin: validation.isSameOrigin,
    };
  } catch (err) {
    if (externalSignal?.aborted) {
      return {
        ok: false,
        errorType: 'aborted',
        message: 'Analysis was cancelled.',
      };
    }

    if (timedOut) {
      return {
        ok: false,
        errorType: 'timeout',
        isSameOrigin: validation.isSameOrigin,
        message:
          'The request timed out after 12 seconds. The website may be slow, unreachable, or blocking browser requests. Try uploading the HTML file or pasting the page source instead.',
      };
    }

    // Standard browser fetch failure on cross-origin requests is almost always CORS blocking
    if (!validation.isSameOrigin) {
      return {
        ok: false,
        errorType: 'cors',
        isSameOrigin: false,
        message:
          `Browser security (CORS) blocked direct HTML retrieval from ${validation.hostname}. For your security and privacy, this tool never routes traffic through unsafe third-party CORS proxies. Use one of the verified local options below to analyze the real HTML.`,
      };
    }

    return {
      ok: false,
      errorType: 'network',
      isSameOrigin: validation.isSameOrigin,
      message:
        err instanceof Error && err.message
          ? `Could not fetch the page: ${err.message}`
          : 'A network error prevented HTML retrieval.',
    };
  } finally {
    globalThis.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', forwardAbort);
  }
}
