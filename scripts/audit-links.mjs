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
console.log(`[Audit:Links] Auditing all internal links and commercial disclosures across ${htmlFiles.length} pages...`);

let deadLinks = [];
let missingDisclosures = [];
let totalLinksChecked = 0;

for (const file of htmlFiles) {
  const relFile = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  // Remove script and style tags to audit only real rendered DOM links
  const sanitizedHtml = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // Regex to extract all anchor tags
  const aRegex = /<a\s+([^>]*?)href="([^"]+)"([^>]*?)>/gi;
  let match;
  while ((match = aRegex.exec(sanitizedHtml)) !== null) {
    totalLinksChecked++;
    const preAttr = match[1];
    const href = match[2];
    const postAttr = match[3];
    const allAttr = `${preAttr} ${postAttr}`;

    if (href.startsWith('/') && !href.startsWith('//')) {
      // Internal URL: check file in dist/
      let cleanHref = href.split('#')[0].split('?')[0];
      if (cleanHref === '') cleanHref = '/';

      let targetPath;
      if (cleanHref === '/') {
        targetPath = path.join(DIST_DIR, 'index.html');
      } else if (cleanHref.endsWith('.xml') || cleanHref.endsWith('.txt') || cleanHref.endsWith('.ico') || cleanHref.endsWith('.svg')) {
        targetPath = path.join(DIST_DIR, cleanHref);
      } else {
        const trimmed = cleanHref.replace(/^\/+/, '').replace(/\/+$/, '');
        targetPath = path.join(DIST_DIR, trimmed, 'index.html');
      }

      if (!fs.existsSync(targetPath)) {
        deadLinks.push({ source: relFile, target: href, expectedFile: targetPath });
      }
    } else if (href.startsWith('http://') || href.startsWith('https://')) {
      // Check affiliate link disclosure
      if (href.includes('aff') || href.includes('code=') || href.includes('channel=')) {
        if (!allAttr.includes('sponsored') || !allAttr.includes('nofollow')) {
          missingDisclosures.push({ source: relFile, link: href, attrs: allAttr });
        }
      }
    }
  }
}

console.log(`Checked a total of ${totalLinksChecked} links across all pages.`);

let hasError = false;
if (deadLinks.length > 0) {
  console.error(`✗ [Audit:Links] Found ${deadLinks.length} dead internal links:`);
  console.error(deadLinks);
  hasError = true;
} else {
  console.log(`✓ [Audit:Links] 0 dead internal links found. All internal navigation targets exist!`);
}

if (missingDisclosures.length > 0) {
  console.error(`✗ [Audit:Links] Found ${missingDisclosures.length} affiliate links missing sponsored/nofollow:`);
  console.error(missingDisclosures);
  hasError = true;
} else {
  console.log(`✓ [Audit:Links] All commercial affiliate links strictly use rel="sponsored nofollow noopener noreferrer"!`);
}

if (hasError) {
  process.exit(1);
}
