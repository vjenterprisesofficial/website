# VJ Enterprises SEO HTML Fetcher (Cloudflare Worker)

This tiny, free-tier Cloudflare Worker lets your static GitHub Pages **Free Website SEO Analyzer** fetch public HTML pages safely—without exposing visitors to unsafe public CORS proxies or adding a backend database/server.

- **Free Tier**: 100,000 requests/day on Cloudflare Workers
- **Locked CORS**: Only `https://vjenterprisesdigitalsolutions.com` (and localhost dev) can call it
- **SSRF Protection**: Blocks `localhost`, private/internal IPv4/IPv6 ranges, cloud metadata IPs, non-HTTP(S) schemes, and validates every redirect hop
- **Safe Limits**: 5 MB streaming cap, 12-second timeout, HTML-only content-type check
- **Honest Behavior**: Does not spoof browsers or bypass CAPTCHA/WAF blocks (`401`/`403`/`429`/`cf-mitigated`)

---

## Option A: Deploy via Cloudflare Dashboard (No CLI Needed — ~3 Minutes)

1. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com/) (free account).
2. Go to **Workers & Pages** → **Create** → **Create Worker**.
3. Name it `vj-seo-html-fetcher` and click **Deploy**.
4. Click **Edit code**, replace the contents with [`src/index.js`](./src/index.js), and click **Deploy**.
5. Copy your Worker URL, e.g.:
   ```
   https://vj-seo-html-fetcher.<your-subdomain>.workers.dev
   ```
6. Open `https://vj-seo-html-fetcher.<your-subdomain>.workers.dev/health` in your browser to confirm it returns:
   ```json
   {"ok":true,"service":"vj-seo-html-fetcher"}
   ```

## Option B: Deploy via Wrangler CLI

```powershell
cd workers/html-fetcher
npx wrangler login
npx wrangler deploy
```

---

## Connect It to Your Website

### 1. Live Site (GitHub Actions)
1. Open your GitHub repository → **Settings** → **Secrets and variables** → **Actions** → **Variables** tab.
2. Click **New repository variable**:
   - **Name**: `VITE_HTML_FETCH_ENDPOINT`
   - **Value**: `https://vj-seo-html-fetcher.<your-subdomain>.workers.dev`
3. Push to `master` (or run **Actions → Deploy to GitHub Pages → Run workflow**).

`.github/workflows/deploy.yml` automatically passes `VITE_HTML_FETCH_ENDPOINT` into `npm run build`.

### 2. Local Development
Copy `.env.example` to `.env.local` and set:
```env
VITE_HTML_FETCH_ENDPOINT=https://vj-seo-html-fetcher.<your-subdomain>.workers.dev
```
Restart `npm run dev`.

---

## Optional: Add a Free Rate Limit Rule (Recommended)
If you attach a custom route (e.g. `seo-fetch.vjenterprisesdigitalsolutions.com/*`) in Cloudflare:
- Go to **Security** → **WAF** → **Rate limiting rules** → **Create rule**
- Limit requests per IP (e.g., 30 requests per minute) to protect your Worker quota from abuse.
