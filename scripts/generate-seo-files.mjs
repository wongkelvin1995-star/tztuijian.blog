import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://tztuijian.blog';
const BRANDS_FILE = path.resolve('data/brands.json');
const ARTICLES_FILE = path.resolve('data/articles.json');
const PUBLIC_DIR = path.resolve('public');
const DIST_DIR = path.resolve('dist');

const brands = JSON.parse(fs.readFileSync(BRANDS_FILE, 'utf8'));
const articles = JSON.parse(fs.readFileSync(ARTICLES_FILE, 'utf8'));
const speedTests = JSON.parse(fs.readFileSync(path.resolve('src/data/speed-tests.json'), 'utf8'));

// Static core sections and tools
const staticPages = [
  { url: '/', prio: '1.0', changefreq: 'daily', lastmod: '2026-12-06' },
  { url: '/speed-tests/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-12-06' },
  { url: '/recommend/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/ranking/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/budget/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/compare/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/brands/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/deals/', prio: '0.9', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/tools/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },

  // Recommendation subpages
  { url: '/recommend/stable/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/recommend/budget/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/recommend/value/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/recommend/high-speed/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/recommend/premium/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/recommend/beginners/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },

  // Budget subpages
  { url: '/budget/under-10/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/budget/10-20/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/budget/20-30/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/budget/30-50/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/budget/over-50/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },

  // Compare subpages
  { url: '/compare/monthly/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/compare/annual/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/compare/traffic/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/compare/pay-as-you-go/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },

  // Buying Guide subpages
  { url: '/buying-guide/students/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/multiple-devices/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/high-traffic/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/long-term/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/remote-work/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/vpn-selection/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/vpn-vs-airport/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/clash-compatibility/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/device-selection/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/avoid-pitfalls/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/free-vs-paid/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },
  { url: '/buying-guide/refunds/', prio: '0.8', changefreq: 'weekly', lastmod: '2026-11-28' },

  // Tools
  { url: '/tools/budget-matcher/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/need-matcher/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/plan-calculator/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/annual-calculator/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/traffic-calculator/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/cost-per-gb/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/brand-comparison/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/discount-calculator/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/buying-checklist/', prio: '0.8', changefreq: 'monthly', lastmod: '2026-11-28' },
  { url: '/tools/favorites/', prio: '0.7', changefreq: 'monthly', lastmod: '2026-11-28' }
];

// Add 34 brand pages
const brandPages = brands.map((b) => ({
  url: b.url,
  prio: '0.7',
  changefreq: 'monthly',
  lastmod: b.updatedAt || '2026-11-28'
}));

const speedPages = speedTests.map((t) => ({
  url: `/speed-tests/${t.slug}/`,
  prio: '0.8',
  changefreq: 'monthly',
  lastmod: '2026-12-06'
}));

const allUrls = [...staticPages, ...speedPages, ...brandPages];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

for (const item of allUrls) {
  const loc = `${SITE_URL}${item.url.endsWith('/') ? item.url : `${item.url}/`}`;
  xml += `  <url>\n`;
  xml += `    <loc>${loc}</loc>\n`;
  xml += `    <lastmod>${item.lastmod}</lastmod>\n`;
  xml += `    <changefreq>${item.changefreq}</changefreq>\n`;
  xml += `    <priority>${item.prio}</priority>\n`;
  xml += `  </url>\n`;
}

xml += `</urlset>\n`;

// Write to public and dist
fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), xml, 'utf8');

if (fs.existsSync(DIST_DIR)) {
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
}

// Robots.txt
const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: https://tztuijian.blog/sitemap.xml\n`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');
if (fs.existsSync(DIST_DIR)) {
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');
}

// Sanity check: every built page should be listed in the sitemap
if (fs.existsSync(DIST_DIR)) {
  const listed = new Set(allUrls.map((u) => (u.url.endsWith('/') ? u.url : u.url + '/')));
  const missing = [];
  const walk = (dir) => {
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (f === 'index.html') {
        let rel = '/' + path.relative(DIST_DIR, dir).split(path.sep).join('/');
        rel = rel === '/' ? '/' : rel + '/';
        if (!listed.has(rel)) missing.push(rel);
      }
    }
  };
  walk(DIST_DIR);
  if (missing.length) console.warn('WARNING: built pages missing from sitemap:\n' + missing.join('\n'));
}

console.log(`Generated sitemap.xml with ${allUrls.length} valid canonical URLs.`);
