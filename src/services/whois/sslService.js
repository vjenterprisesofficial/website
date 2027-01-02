/**
 * Legitimate Live SSL/TLS Certificate Inspection Integration
 *
 * Uses a configurable public CORS-enabled live TLS handshake inspection API
 * (default: https://api.domainee.dev/v1/tools/ssl-check).
 *
 * IMPORTANT:
 * - Never treats Certificate Transparency (CT) logs as proof of current SSL validity.
 * - Never claims an SSL certificate is valid unless the live TLS check explicitly
 *   verifies `authorized === true` and `expired === false` with valid dates.
 * - Gracefully returns `Not Available` if the inspection service is rate-limited,
 *   blocked, or unreachable from the browser.
 */

import { fetchWithTimeout } from './domainUtils.js';

const DEFAULT_SSL_API_URL = 'https://api.domainee.dev/v1/tools/ssl-check';

export function getSslApiUrl() {
  const configured =
    (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SSL_CHECK_API_URL) ||
    (typeof process !== 'undefined' && process.env?.VITE_SSL_CHECK_API_URL);
  if (typeof configured === 'string' && configured.trim().startsWith('https://')) {
    return configured.trim().replace(/\/$/, '');
  }
  return DEFAULT_SSL_API_URL;
}

function formatIssuer(issuer) {
  if (!issuer) return null;
  if (typeof issuer === 'string') return issuer.trim() || null;
  const org = issuer.O || issuer.organizationName || '';
  const cn = issuer.CN || issuer.commonName || '';
  if (org && cn && org !== cn) return `${org} (${cn})`;
  return org || cn || null;
}

/**
 * Performs a live SSL/TLS certificate inspection for `hostname` on port 443.
 */
export async function lookupSslCertificate(hostname, signal) {
  const baseUrl = getSslApiUrl();
  const sourceLabel = `Live TLS Inspection (${new URL(baseUrl).hostname})`;

  try {
    const url = `${baseUrl}?host=${encodeURIComponent(hostname)}`;
    const response = await fetchWithTimeout(
      url,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      },
      12000
    );

    if (response.status === 429) {
      return {
        available: false,
        status: 'Not Available',
        variant: 'unavailable',
        issuer: null,
        validFrom: null,
        validTo: null,
        daysUntilExpiry: null,
        protocol: null,
        cipher: null,
        authorized: null,
        authorizationError: null,
        subjectCn: null,
        altNames: [],
        source: sourceLabel,
        error: 'The SSL inspection service temporarily rate-limited this request. Please try again shortly.',
      };
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok || !payload || payload.ok === false) {
      const apiMsg = payload?.error?.message || `HTTP ${response.status}`;
      const isNoSsl = /ECONNREFUSED|ETIMEDOUT|no.*certificate|unable to connect|not.*resolved/i.test(apiMsg);
      return {
        available: false,
        status: isNoSsl ? 'Unavailable / No HTTPS Response' : 'Not Available',
        variant: 'unavailable',
        issuer: null,
        validFrom: null,
        validTo: null,
        daysUntilExpiry: null,
        protocol: null,
        cipher: null,
        authorized: null,
        authorizationError: null,
        subjectCn: null,
        altNames: [],
        source: sourceLabel,
        error: `Live SSL certificate check could not verify ${hostname}: ${apiMsg}`,
      };
    }

    const data = payload.data || {};
    const validFrom = typeof data.validFrom === 'string' ? data.validFrom : null;
    const validTo = typeof data.validTo === 'string' ? data.validTo : null;
    const nowMs = Date.now();
    const validFromMs = validFrom ? Date.parse(validFrom) : NaN;
    const validToMs = validTo ? Date.parse(validTo) : NaN;

    const isTimeExpired = data.expired === true || (!Number.isNaN(validToMs) && validToMs < nowMs);
    const isNotYetValid = !Number.isNaN(validFromMs) && validFromMs > nowMs;
    const hasDates = !Number.isNaN(validFromMs) && !Number.isNaN(validToMs);
    const isAuthorized = data.authorized === true && !data.authorizationError;

    // Never claim Valid unless live TLS verification AND date bounds BOTH pass
    let status = 'Not Available';
    let variant = 'unavailable';

    if (isTimeExpired) {
      status = 'Expired';
      variant = 'expired';
    } else if (isNotYetValid) {
      status = 'Not Yet Valid';
      variant = 'expiring';
    } else if (isAuthorized && hasDates) {
      const daysLeft = typeof data.daysUntilExpiry === 'number'
        ? data.daysUntilExpiry
        : Math.floor((validToMs - nowMs) / (1000 * 60 * 60 * 24));
      if (daysLeft <= 30) {
        status = 'Valid (Expiring Soon)';
        variant = 'expiring';
      } else {
        status = 'Valid';
        variant = 'active';
      }
    } else if (hasDates && data.authorized === false) {
      status = 'Invalid / Untrusted Chain';
      variant = 'expired';
    }

    return {
      available: true,
      status,
      variant,
      issuer: formatIssuer(data.issuer),
      validFrom,
      validTo,
      daysUntilExpiry: typeof data.daysUntilExpiry === 'number'
        ? data.daysUntilExpiry
        : hasDates
          ? Math.floor((validToMs - nowMs) / (1000 * 60 * 60 * 24))
          : null,
      protocol: data.protocol || null,
      cipher: data.cipher?.name || null,
      authorized: typeof data.authorized === 'boolean' ? data.authorized : null,
      authorizationError: data.authorizationError || null,
      subjectCn: data.subject?.CN || null,
      altNames: Array.isArray(data.altNames) ? data.altNames.slice(0, 10) : [],
      source: sourceLabel,
      error: null,
    };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return {
      available: false,
      status: 'Not Available',
      variant: 'unavailable',
      issuer: null,
      validFrom: null,
      validTo: null,
      daysUntilExpiry: null,
      protocol: null,
      cipher: null,
      authorized: null,
      authorizationError: null,
      subjectCn: null,
      altNames: [],
      source: sourceLabel,
      error: 'Reliable browser-side live SSL inspection is currently unavailable (network, CORS, or timeout issue).',
    };
  }
}
