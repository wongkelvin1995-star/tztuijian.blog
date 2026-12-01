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
console.log(`[Audit:Content] Checking ${htmlFiles.length} generated HTML files in dist/...`);

let issues = [];

for (const file of htmlFiles) {
  const relPath = path.relative(DIST_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  // Check 1: Replacement chars
  if (html.includes('\uFFFD')) {
    issues.push({ file: relPath, issue: 'Contains Unicode replacement character (\\uFFFD)' });
  }

  // Check 2: Raw markdown table syntax in body
  if (/\|[\s:|-]+\|/.test(html) && !html.includes('<code>')) {
    issues.push({ file: relPath, issue: 'Contains unparsed Markdown table syntax' });
  }

  // Check 3: Raw markdown heading syntax
  if (/<p>\s*#{1,6}\s+/.test(html)) {
    issues.push({ file: relPath, issue: 'Contains unparsed Markdown heading (#)' });
  }

  // Check 4: Unparsed template or mustache syntax
  if (/\{\{[^}]+\}\}/.test(html)) {
    issues.push({ file: relPath, issue: 'Contains raw unparsed mustache syntax ({{...}})' });
  }

  // Check 5: Empty body text
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch || bodyMatch[1].trim().length < 200) {
    issues.push({ file: relPath, issue: 'Body content is suspiciously short or empty' });
  }
}

if (issues.length === 0) {
  console.log(`✓ [Audit:Content] PASSED: All ${htmlFiles.length} files passed content and character integrity checks!`);
} else {
  console.error(`✗ [Audit:Content] FAILED: Found ${issues.length} content issues:`);
  console.error(issues);
  process.exit(1);
}
