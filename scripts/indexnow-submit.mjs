import fs from 'node:fs';
import path from 'node:path';

const HOST = 'tztuijian.blog';
const KEY = 'tzt2027b9f3e4c81a7d6025e8194d4a1';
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

  for (const endpoint of endpoints) {
    try {
      console.log(`Submitting to: ${endpoint}`);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
      });

      console.log(`Response status from ${endpoint}: ${res.status} ${res.statusText}`);
      if (res.status === 200 || res.status === 202) {
        console.log(`✓ Successfully notified IndexNow endpoint.`);
      } else {
        const text = await res.text();
        console.log(`Notice: Server returned response: ${text || '(empty)'}`);
      }
    } catch (err) {
      console.warn(`Endpoint ${endpoint} request failed: ${err.message}. Network notice logged.`);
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
    urls: urlList
  }, null, 2), 'utf8');

  console.log(`Saved submission log to data/indexnow-submission-log.json`);
}

submitIndexNow();
