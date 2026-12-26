# WHOIS Lookup Tool – Setup & Deployment Guide
## VJ Enterprises Digital Solutions

This guide documents the **WHOIS Lookup** tool integrated into `https://vjenterprisesdigitalsolutions.com/tools/whois-lookup` using React.js + Vite, GitHub Pages, and official/public CORS-enabled APIs directly from the browser (no Node.js backend, no database, and no Google Apps Script / Google Sheets integration).

---

## 1. API Sources

| Feature | Provider / Standard | Endpoint | Auth / Key | Notes |
| --- | --- | --- | --- | --- |
| Domain Registration | **ICANN / IANA RDAP** | `https://data.iana.org/rdap/dns.json` → authoritative TLD RDAP server | None | HTTPS + CORS; strictly discards personal/registrant vCard data. |
| DNS Records & SPF | **Google Public DNS (DoH)** | `https://dns.google/resolve` | None | Retrieves `A`, `AAAA`, `CNAME`, `MX`, `NS`, `TXT`. SPF identified strictly via `v=spf1`. |
| Hosting / Network ASN | **ipwho.is** (fallback: **O-X-L GeoIP ASN**) | `https://ipwho.is/{ip}` / `https://geoip.oxl.app/api/ip/{ip}` | None | HTTPS + CORS. Detects CDN/proxy networks (Cloudflare, Fastly, GitHub Pages, Akamai, etc.) and never claims origin hosting behind a CDN. |
| Live SSL/TLS Check | **Domainee SSL Check API** (configurable) | `https://api.domainee.dev/v1/tools/ssl-check?host={domain}` | None | Live TLS handshake check. Rate-limited (30 req/min, 500/day per IP). Override via `VITE_SSL_CHECK_API_URL`. Historical CT logs are **never** treated as proof of validity. |

> **Browser-side limitation note:** Because browsers cannot inspect a remote server's raw X.509 certificate chain directly, live SSL checking uses a public HTTPS+CORS TLS inspection service. If that service is unavailable or rate-limited, the UI honestly reports `Not Available` rather than guessing or falling back to Certificate Transparency logs.

---

## 2. Optional Frontend Configuration

No API keys or environment variables are required to run the tool. Optionally, copy `.env.example` to `.env.local` if you want to override the live SSL inspection endpoint:

```env
VITE_SSL_CHECK_API_URL=https://api.domainee.dev/v1/tools/ssl-check
```

---

## 3. Privacy & Data Handling

- Queries and displays publicly available technical domain information only.
- Strictly excludes private WHOIS contact records, hidden registrant details, personal emails/phones, and visitor tracking data.
- Does not store search history or submit lookup records to any backend or spreadsheet.
- Aligned with applicable Indian privacy and data protection standards, including the **Digital Personal Data Protection Act, 2023 (DPDP Act, 2023)**.

---

## 4. GitHub Pages Deployment

The existing Vite configuration (`base: '/'`), `public/CNAME` (`vjenterprisesdigitalsolutions.com`), `public/404.html`, and `.github/workflows/deploy.yml` remain unchanged.

`npm run build` automatically runs `scripts/generate-seo.js`, which generates:
- `dist/tools/whois-lookup/index.html` (pre-rendered SEO title, meta description, canonical URL, Open Graph tags, JSON-LD)
- Updated `dist/sitemap.xml` and `public/sitemap.xml`

---

## 5. Testing

Run the automated test script locally:
```bash
node scripts/test-whois.mjs
```

And verify on production (`https://vjenterprisesdigitalsolutions.com/tools/whois-lookup`):
- [ ] Valid `.com` domain (e.g. `vjenterprisesdigitalsolutions.com`)
- [ ] Valid `.in` domain (e.g. `google.in`)
- [ ] Invalid domain (e.g. `not a domain`, `user@example.com`, `1.1.1.1`, `localhost`)
- [ ] Unsupported TLD (e.g. `github.io` — shows RDAP unavailable notice while DNS/SSL still load)
- [ ] Missing registration/DNS/SSL data handled cleanly (never falsely claims `Valid`)
- [ ] Mobile viewport layout (`375px` width) and mobile `Tools → WHOIS Lookup` submenu
- [ ] Direct URL navigation & hard refresh on `/tools/whois-lookup`
