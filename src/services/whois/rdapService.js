/**
 * Official ICANN / IANA RDAP Integration
 *
 * Uses the IANA RDAP DNS bootstrap file (https://data.iana.org/rdap/dns.json)
 * to discover the authoritative RDAP server for a domain extension, then queries
 * that authoritative server directly.
 *
 * Privacy guarantee:
 * - Strictly extracts public technical domain data only (registrar name/ID,
 *   registration/expiry/update dates, EPP statuses, nameservers).
 * - Strictly ignores and discards registrant, admin, tech, billing, and any
 *   personal vCard fields (names, emails, phone numbers, postal addresses).
 */

import { fetchWithTimeout } from './domainUtils.js';

export const IANA_BOOTSTRAP_URL = 'https://data.iana.org/rdap/dns.json';
const BOOTSTRAP_CACHE_KEY = 'vj_rdap_dns_bootstrap_v1';
const BOOTSTRAP_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

let memoryBootstrap = null;

/**
 * Loads and caches the IANA RDAP DNS bootstrap registry.
 * Returns a Map<tld, string[]> of HTTPS base URLs.
 */
export async function getRdapBootstrapMap(signal) {
  if (memoryBootstrap && Date.now() - memoryBootstrap.fetchedAt < BOOTSTRAP_TTL_MS) {
    return memoryBootstrap;
  }

  try {
    const cachedRaw = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < BOOTSTRAP_TTL_MS && Array.isArray(cached.entries)) {
        const map = new Map(cached.entries);
        memoryBootstrap = { map, publication: cached.publication || null, fetchedAt: cached.fetchedAt };
        return memoryBootstrap;
      }
    }
  } catch {
    // sessionStorage unavailable or corrupted; ignore safely
  }

  const response = await fetchWithTimeout(
    IANA_BOOTSTRAP_URL,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    },
    10000
  );

  if (!response.ok) {
    throw new Error(`Unable to fetch IANA RDAP bootstrap registry (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!data || !Array.isArray(data.services)) {
    throw new Error('IANA RDAP bootstrap registry returned an unexpected format.');
  }

  const map = new Map();
  for (const service of data.services) {
    if (!Array.isArray(service) || service.length < 2) continue;
    const [tlds, urls] = service;
    if (!Array.isArray(tlds) || !Array.isArray(urls)) continue;

    // Prefer HTTPS endpoints exclusively; never send insecure HTTP from HTTPS pages
    const httpsUrls = urls
      .filter((u) => typeof u === 'string' && u.toLowerCase().startsWith('https://'))
      .map((u) => (u.endsWith('/') ? u : `${u}/`));

    if (httpsUrls.length === 0) continue;

    for (const tld of tlds) {
      if (typeof tld === 'string') {
        map.set(tld.toLowerCase(), httpsUrls);
      }
    }
  }

  const fetchedAt = Date.now();
  memoryBootstrap = { map, publication: data.publication || null, fetchedAt };

  try {
    sessionStorage.setItem(
      BOOTSTRAP_CACHE_KEY,
      JSON.stringify({
        fetchedAt,
        publication: data.publication || null,
        entries: Array.from(map.entries()),
      })
    );
  } catch {
    // Ignore storage quota errors
  }

  return memoryBootstrap;
}

/**
 * Extracts only the organization/registrar name from a registrar entity's vCard.
 * Never extracts personal contacts, emails, phone numbers, or addresses.
 */
function extractRegistrarName(entities = []) {
  if (!Array.isArray(entities)) return { name: null, ianaId: null };

  const registrarEntity = entities.find(
    (entity) => Array.isArray(entity?.roles) && entity.roles.some((r) => String(r).toLowerCase() === 'registrar')
  );

  if (!registrarEntity) {
    return { name: null, ianaId: null };
  }

  let name = null;
  if (Array.isArray(registrarEntity.vcardArray) && Array.isArray(registrarEntity.vcardArray[1])) {
    const props = registrarEntity.vcardArray[1];
    const fnProp = props.find((p) => Array.isArray(p) && String(p[0]).toLowerCase() === 'fn');
    const orgProp = props.find((p) => Array.isArray(p) && String(p[0]).toLowerCase() === 'org');

    const candidate = (fnProp && typeof fnProp[3] === 'string' && fnProp[3].trim())
      || (orgProp && typeof orgProp[3] === 'string' && orgProp[3].trim())
      || null;

    if (candidate && !/redacted/i.test(candidate)) {
      name = candidate;
    }
  }

  let ianaId = null;
  if (Array.isArray(registrarEntity.publicIds)) {
    const ianaEntry = registrarEntity.publicIds.find((id) =>
      /iana/i.test(String(id?.type || ''))
    );
    if (ianaEntry && ianaEntry.identifier) {
      ianaId = String(ianaEntry.identifier).trim();
    }
  }

  // Some registries omit vCard fn and only put handle
  if (!name && registrarEntity.handle && !/^\d+$/.test(String(registrarEntity.handle))) {
    const h = String(registrarEntity.handle).trim();
    if (!/redacted/i.test(h)) {
      name = h;
    }
  }

  return { name, ianaId };
}

/**
 * Checks whether an RDAP response indicates redacted registry fields.
 */
function detectRedaction(rdapData) {
  if (!rdapData || typeof rdapData !== 'object') return false;

  if (Array.isArray(rdapData.redacted) && rdapData.redacted.length > 0) {
    return true;
  }

  if (Array.isArray(rdapData.remarks)) {
    return rdapData.remarks.some((remark) => {
      const title = String(remark?.title || '');
      const desc = Array.isArray(remark?.description) ? remark.description.join(' ') : '';
      return /redact|privacy|gdpr|data protected|non-public/i.test(`${title} ${desc}`);
    });
  }

  return false;
}

/**
 * Parses an official RDAP domain JSON payload strictly into public technical fields.
 */
export function parseRdapResponse(data, serverUrl, queriedDomain) {
  const events = Array.isArray(data?.events) ? data.events : [];
  const findEventDate = (matchers) => {
    const match = events.find((ev) => {
      const action = String(ev?.eventAction || '').toLowerCase();
      return matchers.some((m) => action === m);
    });
    return typeof match?.eventDate === 'string' ? match.eventDate : null;
  };

  const registrationDate = findEventDate(['registration']);
  const expiryDate = findEventDate(['expiration', 'soft expiration']);
  const lastChangedDate = findEventDate(['last changed', 'last update of rdap database']);

  const { name: registrar, ianaId: registrarIanaId } = extractRegistrarName(data?.entities);

  const rawStatuses = Array.isArray(data?.status)
    ? data.status.filter((s) => typeof s === 'string' && s.trim()).map((s) => s.trim())
    : [];

  const nameservers = Array.isArray(data?.nameservers)
    ? data.nameservers
        .map((ns) => (typeof ns?.ldhName === 'string' ? ns.ldhName.toLowerCase().replace(/\.$/, '') : null))
        .filter(Boolean)
    : [];

  const dnssecSigned = typeof data?.secureDNS?.delegationSigned === 'boolean'
    ? data.secureDNS.delegationSigned
    : null;

  return {
    available: true,
    found: true,
    unsupportedTld: false,
    source: `ICANN / IANA RDAP (${new URL(serverUrl).hostname})`,
    serverUrl,
    domainName: typeof data?.ldhName === 'string' ? data.ldhName.toLowerCase().replace(/\.$/, '') : queriedDomain,
    registrar: registrar || null,
    registrarIanaId: registrarIanaId || null,
    registrationDate,
    expiryDate,
    lastChangedDate,
    rawStatuses,
    nameservers: Array.from(new Set(nameservers)),
    dnssecSigned,
    isRedacted: detectRedaction(data),
    error: null,
  };
}

/**
 * Looks up public RDAP registration details for the registrable domain.
 */
export async function lookupRdap(registrableDomain, tld, signal) {
  let bootstrap;
  try {
    bootstrap = await getRdapBootstrapMap(signal);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return {
      available: false,
      found: false,
      unsupportedTld: false,
      source: 'ICANN / IANA RDAP',
      serverUrl: null,
      domainName: registrableDomain,
      registrar: null,
      registrarIanaId: null,
      registrationDate: null,
      expiryDate: null,
      lastChangedDate: null,
      rawStatuses: [],
      nameservers: [],
      dnssecSigned: null,
      isRedacted: false,
      error: 'Could not reach the IANA RDAP bootstrap registry at this time.',
    };
  }

  const servers = bootstrap.map.get(tld.toLowerCase());
  if (!servers || servers.length === 0) {
    return {
      available: false,
      found: false,
      unsupportedTld: true,
      source: 'IANA RDAP Bootstrap Registry',
      serverUrl: null,
      domainName: registrableDomain,
      registrar: null,
      registrarIanaId: null,
      registrationDate: null,
      expiryDate: null,
      lastChangedDate: null,
      rawStatuses: [],
      nameservers: [],
      dnssecSigned: null,
      isRedacted: false,
      error: `The .${tld} extension does not currently publish an HTTPS RDAP server in the official IANA bootstrap registry. DNS and SSL information may still appear below if available.`,
    };
  }

  let lastError = 'RDAP server did not respond.';
  for (const baseServer of servers) {
    const queryUrl = `${baseServer}domain/${encodeURIComponent(registrableDomain)}`;
    try {
      const response = await fetchWithTimeout(
        queryUrl,
        {
          method: 'GET',
          headers: { Accept: 'application/rdap+json, application/json' },
          signal,
        },
        12000
      );

      if (response.status === 404) {
        return {
          available: true,
          found: false,
          unsupportedTld: false,
          source: `ICANN / IANA RDAP (${new URL(baseServer).hostname})`,
          serverUrl: baseServer,
          domainName: registrableDomain,
          registrar: null,
          registrarIanaId: null,
          registrationDate: null,
          expiryDate: null,
          lastChangedDate: null,
          rawStatuses: [],
          nameservers: [],
          dnssecSigned: null,
          isRedacted: false,
          error: `No registration record was found for "${registrableDomain}" in the authoritative .${tld} RDAP registry.`,
        };
      }

      if (response.status === 429) {
        lastError = 'The authoritative RDAP registry temporarily rate-limited this lookup. Please wait a moment and try again.';
        continue;
      }

      if (!response.ok) {
        lastError = `Authoritative RDAP server returned HTTP ${response.status}.`;
        continue;
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        lastError = 'Authoritative RDAP server returned a non-JSON response.';
        continue;
      }

      const data = await response.json();
      return parseRdapResponse(data, baseServer, registrableDomain);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      lastError = `Browser could not complete a direct RDAP request to ${new URL(baseServer).hostname}. The registry may block cross-origin (CORS) requests or be temporarily unreachable.`;
    }
  }

  return {
    available: false,
    found: false,
    unsupportedTld: false,
    source: 'ICANN / IANA RDAP',
    serverUrl: servers[0] || null,
    domainName: registrableDomain,
    registrar: null,
    registrarIanaId: null,
    registrationDate: null,
    expiryDate: null,
    lastChangedDate: null,
    rawStatuses: [],
    nameservers: [],
    dnssecSigned: null,
    isRedacted: false,
    error: lastError,
  };
}
