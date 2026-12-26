/**
 * Authorized Public IP / ASN Hosting Lookup
 *
 * Uses keyless, HTTPS, CORS-enabled public IP/ASN providers:
 *   1. ipwho.is (https://ipwho.is/{ip})
 *   2. O-X-L GeoIP ASN API fallback (https://geoip.oxl.app/api/ip/{ip})
 *
 * IMPORTANT: Never exposes private API keys, never bypasses CORS,
 * and explicitly flags CDN/edge proxy networks so origin hosting is
 * never misrepresented.
 */

import { detectCdnOrProxy, fetchWithTimeout } from './domainUtils.js';

async function queryIpWhoIs(ip, signal) {
  const response = await fetchWithTimeout(
    `https://ipwho.is/${encodeURIComponent(ip)}`,
    { method: 'GET', headers: { Accept: 'application/json' }, signal },
    9000
  );
  if (!response.ok) {
    throw new Error(`ipwho.is returned HTTP ${response.status}`);
  }
  const data = await response.json();
  if (!data || data.success === false) {
    throw new Error(data?.message || 'IP lookup unsuccessful');
  }

  return {
    providerName: data.connection?.org || data.connection?.isp || null,
    isp: data.connection?.isp || null,
    asn: data.connection?.asn ? `AS${data.connection.asn}` : null,
    networkDomain: data.connection?.domain || null,
    connectionType: data.connection?.type || null,
    rir: data.connection?.rir ? String(data.connection.rir).toUpperCase() : null,
    location: [data.city, data.region, data.country].filter(Boolean).join(', ') || null,
    countryCode: data.country_code || null,
    source: 'ipwho.is Public IP/ASN API',
  };
}

async function queryOxlGeoIp(ip, signal) {
  const response = await fetchWithTimeout(
    `https://geoip.oxl.app/api/ip/${encodeURIComponent(ip)}`,
    { method: 'GET', headers: { Accept: 'application/json' }, signal },
    9000
  );
  if (!response.ok) {
    throw new Error(`geoip.oxl.app returned HTTP ${response.status}`);
  }
  const data = await response.json();
  if (!data || !data.asn) {
    throw new Error('ASN data unavailable');
  }

  const orgName = data.organization?.name || data.info?.name || null;
  return {
    providerName: orgName,
    isp: orgName,
    asn: `AS${data.asn}`,
    networkDomain: data.info?.website || null,
    connectionType: Array.isArray(data.info?.info_types) ? data.info.info_types.join(', ') : null,
    rir: null,
    location: [data.organization?.city, data.organization?.country].filter(Boolean).join(', ') || null,
    countryCode: data.organization?.country || null,
    source: 'O-X-L Public GeoIP ASN API',
  };
}

/**
 * Resolves hosting/network metadata for the primary visible IP address
 * while accurately detecting CDN/proxy/edge platforms.
 */
export async function lookupHostingInfo({ aRecords = [], aaaaRecords = [], cnameRecords = [], nsRecords = [] }, signal) {
  const ip = aRecords[0]?.value || aaaaRecords[0]?.value || null;
  const cnames = cnameRecords.map((r) => r.value);
  const nameservers = nsRecords.map((r) => r.value);

  if (!ip) {
    const cdnFromCname = detectCdnOrProxy({ cnames, nsRecords: nameservers });
    return {
      available: false,
      ip: null,
      provider: cdnFromCname.isProxyOrCdn ? `${cdnFromCname.label} (via CNAME — origin IP not resolved)` : null,
      isp: null,
      asn: null,
      networkDomain: null,
      location: null,
      rir: null,
      isProxyOrCdn: cdnFromCname.isProxyOrCdn,
      cdnLabel: cdnFromCname.label,
      cdnNote: cdnFromCname.note,
      source: cdnFromCname.isProxyOrCdn ? 'DNS CNAME Inspection' : 'Public IP/ASN Lookup',
      error: 'No A or AAAA IP address record is currently available to identify the network provider.',
    };
  }

  let lookup = null;
  let lastError = null;

  for (const fetcher of [queryIpWhoIs, queryOxlGeoIp]) {
    try {
      lookup = await fetcher(ip, signal);
      break;
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      lastError = err.message;
    }
  }

  const cdnCheck = detectCdnOrProxy({
    ip,
    asn: lookup?.asn || null,
    org: lookup?.providerName || '',
    isp: lookup?.isp || '',
    cnames,
    nsRecords: nameservers,
  });

  if (!lookup) {
    return {
      available: false,
      ip,
      provider: cdnCheck.isProxyOrCdn ? cdnCheck.label : null,
      isp: null,
      asn: null,
      networkDomain: null,
      location: null,
      rir: null,
      isProxyOrCdn: cdnCheck.isProxyOrCdn,
      cdnLabel: cdnCheck.label,
      cdnNote: cdnCheck.note,
      source: 'Public IP/ASN Lookup',
      error: lastError || 'Hosting/ASN lookup is temporarily unavailable.',
    };
  }

  return {
    available: true,
    ip,
    provider: lookup.providerName,
    isp: lookup.isp,
    asn: lookup.asn,
    networkDomain: lookup.networkDomain,
    connectionType: lookup.connectionType,
    location: lookup.location,
    countryCode: lookup.countryCode,
    rir: lookup.rir,
    isProxyOrCdn: cdnCheck.isProxyOrCdn,
    cdnLabel: cdnCheck.label,
    cdnNote: cdnCheck.note,
    source: lookup.source,
    error: null,
  };
}
