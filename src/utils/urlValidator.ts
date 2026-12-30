import type { UrlValidationResult } from '../types/seo';

const DISALLOWED_PROTOCOLS = new Set([
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'ftp:',
  'mailto:',
  'tel:',
  'blob:',
]);

/**
 * Validates and normalizes a user-supplied website URL for browser fetch analysis.
 * Strictly accepts only http:// and https:// URLs with valid hostnames.
 */
export function validateWebsiteUrl(
  rawInput: string,
  currentOrigin?: string
): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Please enter a website URL (for example, https://example.com).',
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'URLs cannot contain spaces. Please check your input and try again.',
    };
  }

  const lower = trimmed.toLowerCase();
  const explicitSchemeMatch = lower.match(/^([a-z][a-z0-9+.-]*:)/);
  if (explicitSchemeMatch) {
    const scheme = explicitSchemeMatch[1];
    if (DISALLOWED_PROTOCOLS.has(scheme) || (scheme !== 'http:' && scheme !== 'https:')) {
      return {
        valid: false,
        normalizedUrl: null,
        origin: null,
        hostname: null,
        isSameOrigin: false,
        error: `Unsupported URL protocol "${scheme}". Only http:// and https:// URLs are supported.`,
      };
    }
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Please enter a valid website URL (for example, https://example.com).',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Only http:// and https:// URLs can be analyzed.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'URLs containing embedded credentials are not permitted.',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
  const hasDot = hostname.includes('.');
  const isValidHostname =
    isLocalhost ||
    (hasDot &&
      /^[a-z0-9.-]+$/i.test(hostname) &&
      !hostname.startsWith('.') &&
      !hostname.endsWith('.') &&
      !hostname.includes('..') &&
      hostname.split('.').every((label) => label.length > 0 && label.length <= 63 && !label.startsWith('-') && !label.endsWith('-')) &&
      hostname.split('.').pop()!.length >= 2);

  if (!isValidHostname) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Please enter a valid domain name (for example, https://example.com).',
    };
  }

  const refOrigin =
    currentOrigin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const isSameOrigin = Boolean(refOrigin && parsed.origin === refOrigin);

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    origin: parsed.origin,
    hostname,
    isSameOrigin,
    error: null,
  };
}

/**
 * Resolves a relative same-origin path (e.g. "/services") against the current origin.
 */
export function resolveSameOriginPath(pathInput: string, currentOrigin?: string): UrlValidationResult {
  const origin =
    currentOrigin ?? (typeof window !== 'undefined' ? window.location.origin : '');

  if (!origin) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Current site origin is unavailable.',
    };
  }

  const trimmed = pathInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Please enter a path on this website (for example, /services).',
    };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    const validated = validateWebsiteUrl(trimmed, origin);
    if (!validated.valid) return validated;
    if (!validated.isSameOrigin) {
      return {
        valid: false,
        normalizedUrl: null,
        origin: null,
        hostname: null,
        isSameOrigin: false,
        error: `This URL points to another origin. Same-origin analysis only supports pages hosted on ${origin}.`,
      };
    }
    return validated;
  }

  const safePath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  try {
    const parsed = new URL(safePath, origin);
    if (parsed.origin !== origin) {
      return {
        valid: false,
        normalizedUrl: null,
        origin: null,
        hostname: null,
        isSameOrigin: false,
        error: `Same-origin analysis only supports pages hosted on ${origin}.`,
      };
    }
    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      origin: parsed.origin,
      hostname: parsed.hostname,
      isSameOrigin: true,
      error: null,
    };
  } catch {
    return {
      valid: false,
      normalizedUrl: null,
      origin: null,
      hostname: null,
      isSameOrigin: false,
      error: 'Invalid path. Please enter a valid path such as /about or /services.',
    };
  }
}

/**
 * Safely parses an absolute HTTP/HTTPS URL, returning null if malformed.
 */
export function safeParseHttpUrl(value: string): URL | null {
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}
