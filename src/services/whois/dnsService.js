/**
 * Official Google Public DNS over HTTPS (DoH) Integration
 * Documentation: https://developers.google.com/speed/public-dns/docs/doh
 *
 * Retrieves: A, AAAA, CNAME, MX, NS, and TXT records.
 * Strictly identifies SPF records from TXT responses matching `v=spf1`.
 */

import { fetchWithTimeout } from './domainUtils.js';

const GOOGLE_DOH_ENDPOINT = 'https://dns.google/resolve';

const DNS_TYPE_CODES = {
  A: 1,
  NS: 2,
  CNAME: 5,
  MX: 15,
  TXT: 16,
  AAAA: 28,
};

/**
 * Normalizes a TXT record string by stripping surrounding quotes and joining
 * split character-strings returned by DNS-over-HTTPS JSON responses.
 */
function normalizeTxtData(raw) {
  if (typeof raw !== 'string') return '';
  // Google DoH sometimes returns `"part1" "part2"` for multi-string TXT records
  if (/^"[\s\S]*"$/.test(raw.trim())) {
    const parts = raw.match(/"((?:[^"\\]|\\.)*)"/g);
    if (parts) {
      return parts.map((p) => p.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')).join('');
    }
  }
  return raw.trim();
}

/**
 * Strictly checks whether a TXT value is an SPF record per RFC 7208.
 * Does NOT assume arbitrary TXT records are SPF records.
 */
export function isSpfRecord(txtValue) {
  return /^v=spf1(?:\s|$)/i.test(String(txtValue || '').trim());
}

/**
 * Queries a single DNS record type from Google Public DNS.
 */
async function queryDnsType(domain, type, signal) {
  const url = `${GOOGLE_DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`;
  const response = await fetchWithTimeout(
    url,
    {
      method: 'GET',
      headers: { Accept: 'application/dns-json' },
      signal,
    },
    10000
  );

  if (!response.ok) {
    throw new Error(`Google Public DNS returned HTTP ${response.status} for ${type}.`);
  }

  const data = await response.json();
  const expectedCode = DNS_TYPE_CODES[type];
  const answers = Array.isArray(data?.Answer)
    ? data.Answer.filter((rec) => rec && rec.type === expectedCode && typeof rec.data === 'string')
    : [];

  return {
    status: typeof data?.Status === 'number' ? data.Status : -1, // 0 = NOERROR, 3 = NXDOMAIN
    answers,
    ad: Boolean(data?.AD),
  };
}

/**
 * Retrieves A, AAAA, CNAME, MX, NS, and TXT records in parallel.
 * Returns partial results if any individual record-type query fails.
 */
export async function lookupDnsRecords(domain, signal) {
  const recordTypes = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT'];

  const settled = await Promise.allSettled(
    recordTypes.map((type) => queryDnsType(domain, type, signal))
  );

  const failedTypes = [];
  const rawResults = {};
  let nxdomain = false;
  let anySuccess = false;
  let dnssecValidated = false;

  settled.forEach((result, idx) => {
    const type = recordTypes[idx];
    if (result.status === 'fulfilled') {
      anySuccess = true;
      rawResults[type] = result.value;
      if (result.value.status === 3) nxdomain = true;
      if (result.value.ad) dnssecValidated = true;
    } else {
      if (result.reason?.name === 'AbortError') {
        throw result.reason;
      }
      failedTypes.push(type);
      rawResults[type] = { status: -1, answers: [] };
    }
  });

  const aRecords = rawResults.A.answers.map((r) => ({
    value: r.data.trim(),
    ttl: r.TTL ?? null,
  }));

  const aaaaRecords = rawResults.AAAA.answers.map((r) => ({
    value: r.data.trim(),
    ttl: r.TTL ?? null,
  }));

  const cnameRecords = rawResults.CNAME.answers.map((r) => ({
    value: r.data.trim().replace(/\.$/, ''),
    ttl: r.TTL ?? null,
  }));

  const mxRecords = rawResults.MX.answers
    .map((r) => {
      const parts = r.data.trim().split(/\s+/);
      const priority = parts.length >= 2 ? Number(parts[0]) : null;
      const exchange = (parts.length >= 2 ? parts[1] : parts[0] || '').replace(/\.$/, '');
      return {
        priority: Number.isFinite(priority) ? priority : null,
        value: exchange,
        ttl: r.TTL ?? null,
      };
    })
    .sort((a, b) => (a.priority ?? 9999) - (b.priority ?? 9999));

  const nsRecords = rawResults.NS.answers.map((r) => ({
    value: r.data.trim().toLowerCase().replace(/\.$/, ''),
    ttl: r.TTL ?? null,
  }));

  const txtRecords = rawResults.TXT.answers
    .map((r) => ({
      value: normalizeTxtData(r.data),
      ttl: r.TTL ?? null,
    }))
    .filter((r) => r.value.length > 0);

  // Strictly identify SPF records only from TXT records starting with v=spf1
  const spfRecords = txtRecords.filter((r) => isSpfRecord(r.value)).map((r) => r.value);

  return {
    available: anySuccess,
    nxdomain,
    dnssecValidated,
    source: 'Google Public DNS (dns.google DoH)',
    a: aRecords,
    aaaa: aaaaRecords,
    cname: cnameRecords,
    mx: mxRecords,
    ns: nsRecords,
    txt: txtRecords,
    spf: spfRecords,
    failedTypes,
    error: anySuccess
      ? failedTypes.length > 0
        ? `Partial DNS response: could not retrieve ${failedTypes.join(', ')} record(s).`
        : null
      : 'Unable to reach Google Public DNS at this time.',
  };
}
