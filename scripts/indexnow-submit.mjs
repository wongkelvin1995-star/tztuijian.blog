import fs from 'node:fs';
import path from 'node:path';

const HOST = 'tztuijian.blog';
// IndexNow key: 32 hexadecimal characters (the previous key contained non-hex letters and was rejected)
const KEY = '5e9a575d7641fdb2297d369400521719';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

// URL list is derived from the generated sitemap so new pages (e.g. /speed-tests/) are never forgotten.
const SITEMAP_FILE = fs.existsSync(path.resolve('dist/sitemap.xml'))
  ? path.resolve('dist/sitemap.xml')
  : path.resolve('public/sitemap.xml');
const sitemapXml = fs.readFileSync(SITEMAP_FILE, 'utf8');
const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) {
  console.error('No URLs found in sitemap; run "npm run build" first.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urlList,
};

async function submitIndexNow() {
  console.log(`Preparing IndexNow submission for ${HOST} with ${urlList.length} URLs...`);
  console.log(`Key location: ${KEY_LOCATION}`);

  const endpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow'
  ];

  const results = [];
  for (const endpoint of endpoints) {
    try {
      console.log(`Submitting to: ${endpoint}`);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });

      console.log(`Response status from ${endpoint}: ${res.status} ${res.statusText}`);
      const text = await res.text();
      // 200 = accepted and key verified; 202 = received, key validation still pending
      const meaning = res.status === 200 ? 'accepted' : res.status === 202 ? 'received (key validation pending)' : 'rejected';
      results.push({ endpoint, status: res.status, meaning, body: text.slice(0, 300) });
      if (res.status === 200 || res.status === 202) {
        console.log(`✓ ${endpoint}: ${meaning}.`);
      } else {
        console.error(`✗ ${endpoint} rejected the submission: ${text || '(empty)'}`);
      }
    } catch (err) {
      results.push({ endpoint, status: 0, meaning: 'request failed', body: err.message });
      console.warn(`Endpoint ${endpoint} request failed: ${err.message}.`);
    }
  }

  // Save submission log
  const logDir = path.resolve('data');
  const logPath = path.join(logDir, 'indexnow-submission-log.json');
  fs.writeFileSync(logPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    host: HOST,
    key: KEY,
    urlCount: urlList.length,
    results,
    urls: urlList
  }, null, 2), 'utf8');

  console.log(`Saved submission log to data/indexnow-submission-log.json`);
  if (!results.some((r) => r.status === 200 || r.status === 202)) {
    console.error('No endpoint accepted the submission.');
    process.exitCode = 1;
  }
}

submitIndexNow();
