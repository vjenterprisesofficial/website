import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = 'vjenterprisesdigitalsolutions.com';
const DOMAIN = `https://${HOST}`;
const DEFAULT_KEY = '0baea9cca75b4b8eac064f4263a5933f';
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || DEFAULT_KEY).trim();
const KEY_LOCATION = `${DOMAIN}/${INDEXNOW_KEY}.txt`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITEMAP_PATH = path.resolve(__dirname, '../out/sitemap.xml');

const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isStrict = args.includes('--strict');
const urlsFlagIdx = args.indexOf('--urls');

function getUrlList() {
  if (urlsFlagIdx !== -1 && args[urlsFlagIdx + 1]) {
    return args[urlsFlagIdx + 1]
      .split(',')
      .map((u) => u.trim())
      .filter(Boolean)
      .map((u) => {
        if (u.startsWith('https://') || u.startsWith('http://')) return u;
        const normalized = u === '/' ? '/' : `/${u.replace(/^\/+|\/+$/g, '')}/`;
        return `${DOMAIN}${normalized}`;
      });
  }

  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(
      `Sitemap not found at ${SITEMAP_PATH}. Run "npm run build" first or pass --urls.`
    );
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)]
    .map((m) => m[1].trim())
    .filter((url) => url.startsWith(`${DOMAIN}/`));
}

async function main() {
  const keyFilePath = path.resolve(__dirname, `../public/${INDEXNOW_KEY}.txt`);
  if (!fs.existsSync(keyFilePath)) {
    throw new Error(`Missing IndexNow key file at ${keyFilePath}`);
  }

  const urlList = [...new Set(getUrlList())];
  if (urlList.length === 0) {
    console.log('IndexNow: No URLs to submit.');
    return;
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (isDryRun) {
    console.log('IndexNow dry-run payload:');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  console.log(`Submitting ${urlList.length} URL(s) to IndexNow (${INDEXNOW_ENDPOINT})...`);
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const bodyText = await response.text().catch(() => '');

  if (response.status === 200 || response.status === 202) {
    console.log(`IndexNow accepted submission (HTTP ${response.status}).`);
    return;
  }

  const msg = `IndexNow returned HTTP ${response.status}${bodyText ? `: ${bodyText}` : ''}`;
  if (isStrict) {
    throw new Error(msg);
  }
  console.warn(`Warning: ${msg}`);
}

main().catch((err) => {
  console.error(`IndexNow error: ${err.message}`);
  if (isStrict) process.exit(1);
});
