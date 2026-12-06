import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');

function getAllHtmlFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(getAllHtmlFiles(fullPath));
    } else if (file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

const htmlFiles = getAllHtmlFiles(DIST_DIR);
console.log(`[Audit:SEO] Verifying technical SEO for ${htmlFiles.length} pages in dist/...`);

let issues = [];
const titles = new Map();
const descriptions = new Map();

for (const file of htmlFiles) {
  const relPath = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  // 1. Check html lang
  if (!html.includes('<html lang="zh-CN">') && !html.includes('<html lang="zh-CN"')) {
    issues.push({ file: relPath, issue: 'Missing lang="zh-CN"' });
  }

  // 2. Check title
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    issues.push({ file: relPath, issue: 'Missing or empty <title>' });
  }

  // 3. Check description
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || !descMatch[1].trim()) {
    issues.push({ file: relPath, issue: 'Missing or empty <meta name="description">' });
  }

  // 4. Check canonical
  const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canMatch || !canMatch[1].startsWith('https://tztuijian.blog')) {
    issues.push({ file: relPath, issue: 'Missing or invalid canonical link' });
  }

  // 5. Check H1
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1Matches.length === 0) {
    issues.push({ file: relPath, issue: 'Missing <h1> heading' });
  } else if (h1Matches.length > 1) {
    issues.push({ file: relPath, issue: `Multiple (${h1Matches.length}) <h1> headings found` });
  }

  // 5b. Duplicate title / description tracking
  if (titleMatch) {
    const k = titleMatch[1].trim();
    titles.set(k, [...(titles.get(k) || []), relPath]);
  }
  if (descMatch) {
    const k = descMatch[1].trim();
    descriptions.set(k, [...(descriptions.get(k) || []), relPath]);
  }

  // 5c. Open Graph basics
  if (!/property="og:title"/i.test(html) || !/property="og:description"/i.test(html) || !/property="og:url"/i.test(html)) {
    issues.push({ file: relPath, issue: 'Missing og:title / og:description / og:url' });
  }

  // 5d. Every <img> needs a non-empty alt
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt="[^"]+"/i.test(m[0])) issues.push({ file: relPath, issue: 'Image without alt text: ' + m[0].slice(0, 80) });
  }

  // 6. Check JSON-LD
  if (!html.includes('application/ld+json')) {
    issues.push({ file: relPath, issue: 'Missing application/ld+json structured data' });
  }
}

// 6b. Duplicate titles / descriptions across pages
for (const [t, files] of titles) {
  if (files.length > 1) issues.push({ file: files.join(', '), issue: 'Duplicate <title>: ' + t });
}
for (const [d, files] of descriptions) {
  if (files.length > 1) issues.push({ file: files.join(', '), issue: 'Duplicate meta description: ' + d.slice(0, 40) });
}

// 6c. Homepage must expose real content without JavaScript
const homePath = path.join(DIST_DIR, 'index.html');
if (fs.existsSync(homePath)) {
  const home = fs.readFileSync(homePath, 'utf8');
  const cards = (home.match(/class="searched-plan-card"/g) || []).length;
  if (cards < 12) issues.push({ file: 'index.html', issue: 'Default plan results not pre-rendered (found ' + cards + ' cards, expected >= 12)' });
  const faqs = (home.match(/class="faq-question"/g) || []).length;
  if (faqs !== 58) issues.push({ file: 'index.html', issue: 'Homepage FAQ count is ' + faqs + ', expected 58' });
  if (!/id="module-speed-tests"/.test(home)) issues.push({ file: 'index.html', issue: 'Homepage speed-test module missing' });
  if (/id="psTotalCount"[^>]*>0</.test(home)) issues.push({ file: 'index.html', issue: 'Result counter is 0 in static HTML' });
}

// 7. Check sitemap and robots
if (!fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))) {
  issues.push({ file: 'sitemap.xml', issue: 'Missing sitemap.xml in dist/' });
}
if (!fs.existsSync(path.join(DIST_DIR, 'robots.txt'))) {
  issues.push({ file: 'robots.txt', issue: 'Missing robots.txt in dist/' });
}

if (issues.length === 0) {
  console.log(`✓ [Audit:SEO] PASSED: All ${htmlFiles.length} pages fully comply with Bing Technical SEO standards!`);
} else {
  console.error(`✗ [Audit:SEO] FAILED: Found ${issues.length} technical SEO issues:`);
  console.error(issues);
  process.exit(1);
}
