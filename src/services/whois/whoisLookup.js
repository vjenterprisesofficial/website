/**
 * WHOIS Lookup Orchestrator
 *
 * Runs official ICANN/RDAP, Google Public DNS, public IP/ASN hosting, and
 * live SSL inspection independently so partial results are always preserved
 * if one provider fails or rate-limits.
 */

import { classifyDomainStatus, normalizeAndValidateDomain } from './domainUtils.js';
import { lookupRdap } from './rdapService.js';
import { lookupDnsRecords } from './dnsService.js';
import { lookupHostingInfo } from './hostingService.js';
import { lookupSslCertificate } from './sslService.js';

export async function performWhoisLookup(rawInput, signal) {
  const validation = normalizeAndValidateDomain(rawInput);
  if (!validation.valid) {
    return { ok: false, validationError: validation.error };
  }

  const { domain, registrableDomain, tld, isSubdomain } = validation;
  const checkedAt = new Date().toISOString();

  // Launch RDAP, DNS, and SSL in parallel. Hosting depends on DNS A/AAAA/CNAME.
  const [rdapSettled, dnsSettled, sslSettled] = await Promise.allSettled([
    lookupRdap(registrableDomain, tld, signal),
    lookupDnsRecords(domain, signal),
    lookupSslCertificate(domain, signal),
  ]);

  if (signal?.aborted) {
    throw signal.reason || new DOMException('Aborted', 'AbortError');
  }

  const rdap =
    rdapSettled.status === 'fulfilled'
      ? rdapSettled.value
      : {
          available: false,
          found: false,
          unsupportedTld: false,
          source: 'ICANN / IANA RDAP',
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
          error: 'RDAP lookup failed unexpectedly.',
        };

  const dns =
    dnsSettled.status === 'fulfilled'
      ? dnsSettled.value
      : {
          available: false,
          nxdomain: false,
          dnssecValidated: false,
          source: 'Google Public DNS (dns.google DoH)',
          a: [],
          aaaa: [],
          cname: [],
          mx: [],
          ns: [],
          txt: [],
          spf: [],
          failedTypes: [],
          error: 'DNS lookup failed unexpectedly.',
        };

  const ssl =
    sslSettled.status === 'fulfilled'
      ? sslSettled.value
      : {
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
          source: 'Live TLS Inspection',
          error: 'SSL inspection failed unexpectedly.',
        };

  // Run hosting lookup using resolved DNS records
  let hosting;
  try {
    hosting = await lookupHostingInfo(
      {
        aRecords: dns.a,
        aaaaRecords: dns.aaaa,
        cnameRecords: dns.cname,
        nsRecords: dns.ns,
      },
      signal
    );
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    hosting = {
      available: false,
      ip: dns.a[0]?.value || dns.aaaa[0]?.value || null,
      provider: null,
      isp: null,
      asn: null,
      networkDomain: null,
      location: null,
      rir: null,
      isProxyOrCdn: false,
      cdnLabel: null,
      cdnNote: null,
      source: 'Public IP/ASN Lookup',
      error: 'Hosting/ASN lookup failed unexpectedly.',
    };
  }

  const statusInfo = classifyDomainStatus({
    expiryDate: rdap.expiryDate,
    rawStatuses: rdap.rawStatuses,
    rdapFound: rdap.found,
  });

  // Determine whether the lookup itself returned meaningful public domain data
  const hasDnsRecords =
    dns.a.length > 0 ||
    dns.aaaa.length > 0 ||
    dns.cname.length > 0 ||
    dns.mx.length > 0 ||
    dns.ns.length > 0 ||
    dns.txt.length > 0;

  const isSuccessfulLookup = Boolean(rdap.found || hasDnsRecords);

  // Merge nameservers from RDAP and DNS NS records (unique, lowercase)
  const combinedNameservers = Array.from(
    new Set([
      ...(rdap.nameservers || []),
      ...(dns.ns || []).map((r) => r.value.toLowerCase()),
    ])
  );

  return {
    ok: true,
    domain,
    registrableDomain,
    tld,
    isSubdomain,
    checkedAt,
    isSuccessfulLookup,
    status: statusInfo,
    rdap,
    dns,
    hosting,
    ssl,
    nameservers: combinedNameservers,
  };
}
