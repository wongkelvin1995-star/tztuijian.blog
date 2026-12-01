import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const CSS_FILE = path.resolve('src/styles/global.css');

console.log('[Audit:Fonts] Auditing Chinese font stacks, typography, and text truncation constraints...');

let issues = [];

// 1. Check global.css font declarations
const css = fs.readFileSync(CSS_FILE, 'utf8');

if (!css.includes('Noto Sans SC') || !css.includes('Noto Serif SC')) {
  issues.push({ check: 'Font Stacks', detail: 'Missing Noto Sans SC or Noto Serif SC in font declarations' });
}

if (!css.includes('PingFang SC') || !css.includes('Microsoft YaHei')) {
  issues.push({ check: 'System Fallback', detail: 'Missing PingFang SC or Microsoft YaHei system fallbacks' });
}

if (!css.includes('overflow-wrap: anywhere')) {
  issues.push({ check: 'Overflow Wrapping', detail: 'Missing overflow-wrap: anywhere for responsive CJK wrapping' });
}

// 2. Check for dangerous ellipsis or clipping on important text in HTML pages
const htmlFiles = fs.readdirSync(DIST_DIR).filter(f => f.endsWith('.html'));

// Scan CSS inside dist/ for forbidden clipping classes on headings or brand names
const distAstroDir = path.join(DIST_DIR, '_astro');
if (fs.existsSync(distAstroDir)) {
  const builtCssFiles = fs.readdirSync(distAstroDir).filter(f => f.endsWith('.css'));
  for (const cFile of builtCssFiles) {
    const builtCss = fs.readFileSync(path.join(distAstroDir, cFile), 'utf8');
    
    // Check if headings have text-overflow: ellipsis
    if (/h[1-4][^{]*\{[^}]*text-overflow:\s*ellipsis/i.test(builtCss)) {
      issues.push({ check: 'Heading Truncation', detail: `Built CSS ${cFile} applies ellipsis to headings!` });
    }
    // Check if brand-name has text-overflow: ellipsis
    if (/\.brand-name[^{]*\{[^}]*text-overflow:\s*ellipsis/i.test(builtCss)) {
      issues.push({ check: 'Brand Name Truncation', detail: `Built CSS ${cFile} applies ellipsis to .brand-name!` });
    }
  }
}

if (issues.length === 0) {
  console.log('✓ [Audit:Fonts] PASSED: All font stacks, system fallbacks, and anti-truncation constraints are fully compliant!');
} else {
  console.error(`✗ [Audit:Fonts] FAILED: Found ${issues.length} font or typography issues:`);
  console.error(issues);
  process.exit(1);
}
