/**
 * Automated Verification Test Suite for WHOIS Lookup
 *
 * Tests:
 * 1. Domain validation (valid .com, .in, URLs, invalid inputs, emails, IPs, localhost, oversized)
 * 2. Expiry & days remaining accuracy (Active, Expiring Soon, Expired, Not Available)
 * 3. SPF extraction accuracy (does NOT treat non-SPF TXT records as SPF)
 * 4. CDN / proxy detection (Fastly / GitHub Pages / Cloudflare / Akamai / origin)
 * 5. Live API checks against official ICANN RDAP (.com & .in), unsupported TLD (.io),
 *    Google Public DNS, IP/ASN lookup, and live SSL check (available & unavailable)
 */

import assert from 'node:assert/strict';

import {
  normalizeAndValidateDomain,
  calculateDaysRemaining,
  classifyDomainStatus,
  detectCdnOrProxy,
} from '../src/services/whois/domainUtils.js';
import { isSpfRecord } from '../src/services/whois/dnsService.js';
import { performWhoisLookup } from '../src/services/whois/whoisLookup.js';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}\n  -> ${err.message}`);
  }
}

console.log('=== 1. Unit Tests: Validation, Status, SPF, CDN ===');

await test('Valid .com domain', () => {
  const res = normalizeAndValidateDomain('  VJEnterprisesDigitalSolutions.com. ');
  assert.equal(res.valid, true);
  assert.equal(res.domain, 'vjenterprisesdigitalsolutions.com');
  assert.equal(res.registrableDomain, 'vjenterprisesdigitalsolutions.com');
  assert.equal(res.tld, 'com');
});

await test('Valid .in domain and multi-label .co.in subdomain', () => {
  const inRes = normalizeAndValidateDomain('google.in');
  assert.equal(inRes.valid, true);
  assert.equal(inRes.tld, 'in');

  const coIn = normalizeAndValidateDomain('https://www.example.co.in/about?x=1');
  assert.equal(coIn.valid, true);
  assert.equal(coIn.domain, 'www.example.co.in');
  assert.equal(coIn.registrableDomain, 'example.co.in');
  assert.equal(coIn.isSubdomain, true);
});

await test('Rejects invalid domains, emails, IPs, localhost, oversized inputs', () => {
  const invalidCases = [
    '',
    '   ',
    'invalid',
    'bad domain.com',
    '-bad.com',
    'bad-.com',
    'user@example.com',
    '1.1.1.1',
    'localhost',
    'app.localhost',
    'a'.repeat(300) + '.com',
    'a'.repeat(550),
  ];
  for (const input of invalidCases) {
    const r = normalizeAndValidateDomain(input);
    assert.equal(r.valid, false, `Expected invalid for "${input.slice(0, 30)}"`);
  }
});

await test('Calculates remaining days & classifies Active, Expiring Soon, Expired, Not Available', () => {
  const now = new Date('2026-12-26T00:00:00Z');
  assert.equal(calculateDaysRemaining('2027-12-26T00:00:00Z', now), 365);

  const active = classifyDomainStatus({ expiryDate: '2027-06-01T00:00:00Z', now });
  assert.equal(active.label, 'Active');

  const expiring = classifyDomainStatus({ expiryDate: '2027-01-10T00:00:00Z', now });
  assert.equal(expiring.label, 'Expiring Soon');
  assert.equal(expiring.daysRemaining, 15);

  const expired = classifyDomainStatus({ expiryDate: '2026-12-20T00:00:00Z', now });
  assert.equal(expired.label, 'Expired');
  assert.ok(expired.daysRemaining < 0);

  const expiredByEpp = classifyDomainStatus({
    expiryDate: '2027-02-01T00:00:00Z',
    rawStatuses: ['redemption period'],
    now,
  });
  assert.equal(expiredByEpp.label, 'Expired');

  const missing = classifyDomainStatus({ expiryDate: null, rawStatuses: [], rdapFound: false, now });
  assert.equal(missing.label, 'Not Available');
  assert.equal(missing.daysRemaining, null);
});

await test('SPF identification strictly matches v=spf1 TXT records only', () => {
  assert.equal(isSpfRecord('v=spf1 include:_spf.google.com ~all'), true);
  assert.equal(isSpfRecord('V=SPF1 -all'), true);
  assert.equal(isSpfRecord('google-site-verification=abc123'), false);
  assert.equal(isSpfRecord('v=DMARC1; p=none'), false);
  assert.equal(isSpfRecord('my-note-about-v=spf1'), false);
});

await test('CDN/proxy detection flags GitHub Pages/Fastly & Cloudflare without claiming origin', () => {
  const gh = detectCdnOrProxy({ ip: '185.199.108.153', asn: 'AS54113', org: 'Fastly, Inc.' });
  assert.equal(gh.isProxyOrCdn, true);

  const cf = detectCdnOrProxy({ ip: '104.21.1.1', asn: 'AS13335', org: 'Cloudflare, Inc.' });
  assert.equal(cf.isProxyOrCdn, true);

  const direct = detectCdnOrProxy({ ip: '192.0.2.50', asn: 'AS64500', org: 'Example Dedicated Host Pvt Ltd' });
  assert.equal(direct.isProxyOrCdn, false);
});

console.log('\n=== 2. Live API Integration Tests ===');

await test('Live lookup: valid .com domain (vjenterprisesdigitalsolutions.com)', async () => {
  const res = await performWhoisLookup('vjenterprisesdigitalsolutions.com');
  assert.equal(res.ok, true);
  assert.equal(res.isSuccessfulLookup, true);
  assert.equal(res.rdap.found, true, `RDAP failed: ${res.rdap.error}`);
  assert.ok(res.rdap.registrationDate, 'Expected registrationDate');
  assert.ok(res.rdap.expiryDate, 'Expected expiryDate');
  assert.ok(res.rdap.rawStatuses.length > 0, 'Expected raw EPP status codes');
  assert.equal(res.dns.available, true);
  assert.ok(res.dns.a.length > 0, 'Expected A record');
  assert.ok(res.dns.spf.length > 0, 'Expected SPF record');
  assert.equal(res.hosting.isProxyOrCdn, true, 'Expected GitHub Pages/Fastly CDN detection');
  assert.equal(res.ssl.available, true, `SSL check failed: ${res.ssl.error}`);
  assert.equal(res.ssl.status, 'Valid');
});

await test('Live lookup: valid .in domain (google.in)', async () => {
  const res = await performWhoisLookup('google.in');
  assert.equal(res.ok, true);
  assert.equal(res.rdap.found, true, `RDAP .in failed: ${res.rdap.error}`);
  assert.equal(res.rdap.registrar, 'MarkMonitor Inc.');
  assert.ok(res.rdap.registrationDate);
  assert.ok(res.rdap.expiryDate);
  assert.equal(res.dns.available, true);
  assert.ok(res.nameservers.length > 0);
});

await test('Live lookup: unsupported RDAP TLD (.io) returns partial results safely', async () => {
  const res = await performWhoisLookup('github.io');
  assert.equal(res.ok, true);
  assert.equal(res.rdap.unsupportedTld, true);
  assert.equal(res.dns.available, true);
  assert.equal(res.isSuccessfulLookup, true, 'DNS should still succeed for partial result');
});

await test('Live lookup: nonexistent domain handles missing registration/DNS/SSL cleanly', async () => {
  const res = await performWhoisLookup('nonexistent-vj-test-9988776655.com');
  assert.equal(res.ok, true);
  assert.equal(res.rdap.found, false);
  assert.equal(res.status.label, 'Not Available');
  assert.equal(res.dns.a.length, 0);
  assert.equal(res.ssl.available, false);
  assert.notEqual(res.ssl.status, 'Valid');
  assert.equal(res.isSuccessfulLookup, false);
});


console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
