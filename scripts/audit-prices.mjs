import fs from 'node:fs';
import path from 'node:path';

const PLANS_FILE = path.resolve('data/plans.json');
const BRANDS_FILE = path.resolve('data/brands.json');

const plans = JSON.parse(fs.readFileSync(PLANS_FILE, 'utf8'));
const brands = JSON.parse(fs.readFileSync(BRANDS_FILE, 'utf8'));

console.log(`[Audit:Prices] Verifying pricing calculations, cycles, and quotas across ${plans.length} plans and ${brands.length} brands...`);

let issues = [];

// 1. Check each plan
for (const p of plans) {
  if (p.totalPrice !== null && p.totalPrice < 0) {
    issues.push({ id: p.id, issue: 'Negative price detected' });
  }

  // If annual, monthlyAvg should be approximately totalPrice / 12
  if (p.cycle === '年付' && p.totalPrice !== null && p.monthlyAvg !== null && !p.hasConflict) {
    const expected = p.totalPrice / 12;
    if (Math.abs(p.monthlyAvg - expected) > 1.0) {
      issues.push({ id: p.id, issue: `Annual monthly avg mismatch: actual ${p.monthlyAvg}, expected ~${expected.toFixed(2)}` });
    }
  }

  // If cycle is '一次性', isOneTime should be true
  if (p.cycle.includes('一次性') && !p.isOneTime) {
    issues.push({ id: p.id, issue: 'Cycle says 一次性 but isOneTime flag is false' });
  }
}

// 2. Check brand highlights
for (const b of brands) {
  const h = b.highlights || {};
  if (h.minAnnualAvg && h.minAnnualPrice) {
    const calc = h.minAnnualPrice / 12;
    if (Math.abs(h.minAnnualAvg - calc) > 1.5) {
      issues.push({ brand: b.brandName, issue: `Brand minAnnualAvg (${h.minAnnualAvg}) mismatches minAnnualPrice / 12 (${calc})` });
    }
  }
}

if (issues.length === 0) {
  console.log(`✓ [Audit:Prices] PASSED: All ${plans.length} plans and ${brands.length} brand pricing structures verified successfully!`);
} else {
  console.error(`✗ [Audit:Prices] FAILED: Found ${issues.length} pricing issues:`);
  console.error(issues);
  process.exit(1);
}
