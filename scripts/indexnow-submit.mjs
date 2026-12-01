import fs from 'node:fs';
import path from 'node:path';

const HOST = 'tztuijian.blog';
const KEY = 'tzt2027b9f3e4c81a7d6025e8194d4a1';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const BRANDS_FILE = path.resolve('data/brands.json');

const brands = JSON.parse(fs.readFileSync(BRANDS_FILE, 'utf8'));

const urlList = [
  `https://${HOST}/`,
  `https://${HOST}/recommend/`,
  `https://${HOST}/ranking/`,
  `https://${HOST}/budget/`,
  `https://${HOST}/compare/`,
  `https://${HOST}/brands/`,
  `https://${HOST}/buying-guide/`,
  `https://${HOST}/deals/`,
  `https://${HOST}/tools/`,
  `https://${HOST}/recommend/stable/`,
  `https://${HOST}/recommend/budget/`,
  `https://${HOST}/recommend/value/`,
  `https://${HOST}/recommend/high-speed/`,
  `https://${HOST}/recommend/premium/`,
  `https://${HOST}/recommend/beginners/`,
  `https://${HOST}/budget/under-10/`,
  `https://${HOST}/budget/10-20/`,
  `https://${HOST}/budget/20-30/`,
  `https://${HOST}/budget/30-50/`,
  `https://${HOST}/budget/over-50/`,
  `https://${HOST}/compare/monthly/`,
  `https://${HOST}/compare/annual/`,
  `https://${HOST}/compare/traffic/`,
  `https://${HOST}/compare/pay-as-you-go/`,
  `https://${HOST}/buying-guide/students/`,
  `https://${HOST}/buying-guide/multiple-devices/`,
  `https://${HOST}/buying-guide/high-traffic/`,
  `https://${HOST}/buying-guide/long-term/`,
  `https://${HOST}/buying-guide/remote-work/`,
  `https://${HOST}/buying-guide/vpn-selection/`,
  `https://${HOST}/buying-guide/vpn-vs-airport/`,
  `https://${HOST}/buying-guide/clash-compatibility/`,
  `https://${HOST}/buying-guide/device-selection/`,
  `https://${HOST}/buying-guide/avoid-pitfalls/`,
  `https://${HOST}/buying-guide/free-vs-paid/`,
  `https://${HOST}/buying-guide/refunds/`,
  `https://${HOST}/tools/budget-matcher/`,
  `https://${HOST}/tools/need-matcher/`,
  `https://${HOST}/tools/plan-calculator/`,
  `https://${HOST}/tools/annual-calculator/`,
  `https://${HOST}/tools/traffic-calculator/`,
  `https://${HOST}/tools/cost-per-gb/`,
  `https://${HOST}/tools/brand-comparison/`,
  `https://${HOST}/tools/discount-calculator/`,
  `https://${HOST}/tools/buying-checklist/`,
  `https://${HOST}/tools/favorites/`,
  ...brands.map((b) => `https://${HOST}${b.url}`)
];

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
