// Shared plan search logic: used at build time (SSG, crawlable default results)
// and in the browser (interactive filtering) so both outputs are identical and
// the first paint never "jumps" from one result set to another.

export interface PlanItem {
  id: string;
  brandId: string;
  brandName: string;
  brandNameEn: string;
  /** Historical / alternative brand names: searchable, never displayed */
  searchAliases?: string[];
  order: number;
  orderCode: string;
  planName: string;
  cycle: string;
  totalPrice: number;
  monthlyAvg: number | null;
  effectiveMonthly: number;
  monthlyQuotaRaw: string | null;
  totalQuotaRaw: string | null;
  /** Monthly GB for recurring plans, total GB for one-time packs (never mixed) */
  effectiveQuota: number;
  perGb: number | null;
  perGbRaw: string;
  isOneTime: boolean;
  hasConflict: boolean;
  couponDisplay: string | null;
  brandCoupon: { code: string; discount: string } | null;
  brandUrl: string;
  affiliateUrl: string;
}

export interface FilterState {
  keyword: string;
  cycle: string; // 'all' | '月付' | '季付' | '半年付' | '年付' | '一次性'
  budget: string; // 'all' | max monthly price as string
  traffic: string; // 'all' | min GB as string
  sort: string; // 'recommend' | 'price-asc' | 'price-desc' | 'traffic-desc' | 'pergb-asc'
}

/** Editor-recommended starting filter: low-risk monthly plans with a usable quota */
export const RECOMMENDED_FILTER: FilterState = {
  keyword: '',
  cycle: '月付',
  budget: '30',
  traffic: '100',
  sort: 'recommend',
};

/** Fully open filter ("重置所有条件") */
export const OPEN_FILTER: FilterState = {
  keyword: '',
  cycle: 'all',
  budget: 'all',
  traffic: 'all',
  sort: 'recommend',
};

export const PAGE_SIZE = 12;

export function getRankBadge(order: number, code: string): string {
  if (order === 1) return '🥇 TOP 01';
  if (order === 2) return '🥈 TOP 02';
  if (order === 3) return '🥉 TOP 03';
  if (order <= 12) return `🎖️ TOP ${String(order).padStart(2, '0')}`;
  return `#${code}`;
}

/** AND-combined filtering. All conditions must hold. */
export function filterPlans(plans: PlanItem[], f: FilterState): PlanItem[] {
  const kw = f.keyword.trim().toLowerCase();
  const maxBudget = f.budget === 'all' ? null : Number(f.budget);
  const minTraffic = f.traffic === 'all' ? null : Number(f.traffic);

  return plans.filter((p) => {
    if (kw) {
      const haystack = [p.brandName, p.brandNameEn, p.planName, ...(p.searchAliases || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(kw)) return false;
    }
    if (f.cycle !== 'all') {
      if (f.cycle === '一次性') {
        if (!p.isOneTime) return false;
      } else if (p.isOneTime || p.cycle !== f.cycle) {
        // A one-time pack is never treated as a recurring plan
        return false;
      }
    }
    if (maxBudget !== null && !(p.effectiveMonthly <= maxBudget)) return false;
    if (minTraffic !== null && !(p.effectiveQuota >= minTraffic)) return false;
    return true;
  });
}

/** Sorting always follows the user's choice; the editor order only applies to 'recommend'. */
export function sortPlans(plans: PlanItem[], sort: string): PlanItem[] {
  const list = [...plans];
  if (sort === 'price-asc') {
    list.sort((a, b) => a.effectiveMonthly - b.effectiveMonthly);
  } else if (sort === 'price-desc') {
    list.sort((a, b) => b.effectiveMonthly - a.effectiveMonthly);
  } else if (sort === 'traffic-desc') {
    list.sort((a, b) => b.effectiveQuota - a.effectiveQuota);
  } else if (sort === 'pergb-asc') {
    const cost = (p: PlanItem) => (p.perGb !== null && p.perGb > 0 ? p.perGb : 999);
    list.sort((a, b) => cost(a) - cost(b));
  } else {
    // 本站编辑推荐顺位: brand order, then records without conflicting versions, then price
    list.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      if (a.hasConflict !== b.hasConflict) return a.hasConflict ? 1 : -1;
      return a.effectiveMonthly - b.effectiveMonthly;
    });
  }
  return list;
}

export function queryPlans(plans: PlanItem[], f: FilterState): PlanItem[] {
  return sortPlans(filterPlans(plans, f), f.sort);
}

export function renderPlanCard(p: PlanItem): string {
  const isAnnual = p.cycle === '年付';
  const isQuarter = p.cycle === '季付';
  const isOneTime = p.isOneTime;
  const avg = p.monthlyAvg ? p.monthlyAvg.toFixed(2) : '';

  let priceHtml = '';
  if (p.cycle === '月付') {
    priceHtml = `<strong class="card-price-num">¥${p.totalPrice}</strong><span class="card-price-unit">/月</span>`;
  } else if (isAnnual) {
    priceHtml = `<strong class="card-price-num">¥${p.totalPrice}</strong><span class="card-price-unit">/年</span><span class="card-price-sub">折合月均 ¥${avg}</span>`;
  } else if (isQuarter) {
    priceHtml = `<strong class="card-price-num">¥${p.totalPrice}</strong><span class="card-price-unit">/季</span><span class="card-price-sub">折合月均 ¥${avg}</span>`;
  } else if (isOneTime) {
    priceHtml = `<strong class="card-price-num">¥${p.totalPrice}</strong><span class="card-price-unit">一次性</span><span class="card-price-sub">不限时长 · 按量扣费</span>`;
  } else {
    priceHtml = `<strong class="card-price-num">¥${p.totalPrice}</strong><span class="card-price-unit">/${p.cycle}</span>${p.monthlyAvg ? `<span class="card-price-sub">折合月均 ¥${avg}</span>` : ''}`;
  }

  const quotaText = p.monthlyQuotaRaw || p.totalQuotaRaw || '以价格表为准';
  const quotaLabel = isOneTime ? '总量额度（一次性）' : '每月额度';
  const showEn = p.brandNameEn && p.brandNameEn.toLowerCase() !== p.brandName.toLowerCase();
  const couponSnippet = p.brandCoupon
    ? `<span class="plan-coupon-badge" title="公开记录券码，未试券">🎟️ 券: ${p.brandCoupon.code} (${p.brandCoupon.discount || '常规'})</span>`
    : '';
  const conflictSnippet = p.hasConflict
    ? `<span class="plan-conflict-badge" title="不同来源对该套餐的价格或额度记录不一致">⚠ 存在冲突版本记录</span>`
    : '';

  return `
        <div class="searched-plan-card">
          <div class="card-top-strip">
            <span class="plan-brand-order">${getRankBadge(p.order, p.orderCode)}</span>
            <span class="plan-cycle-tag badge badge-soft">${p.cycle}</span>
          </div>
          <div class="card-names-block">
            <h3 class="plan-brand-title">
              <a href="${p.brandUrl}">${p.brandName}</a>
              <span class="plan-brand-sub">${showEn ? p.brandNameEn : ''}</span>
            </h3>
            <div class="plan-main-name">${p.planName}</div>
          </div>
          <div class="card-price-block">${priceHtml}</div>
          <div class="card-price-note">标价为公开价目原价，未含优惠券</div>
          <div class="card-specs-row">
            <div class="spec-cell">
              <span class="cell-label">${quotaLabel}</span>
              <strong class="cell-val">${quotaText}</strong>
            </div>
            <div class="spec-cell">
              <span class="cell-label">理论单价</span>
              <strong class="cell-val">${p.perGbRaw || '—'}</strong>
            </div>
          </div>
          ${couponSnippet || conflictSnippet ? `<div class="card-coupon-row">${couponSnippet}${conflictSnippet}</div>` : ''}
          <div class="card-action-btns">
            <a href="${p.brandUrl}" class="almanac-btn almanac-btn-outline plan-btn-detail">查看品牌档案 →</a>
            <a href="${p.affiliateUrl}" target="_blank" rel="sponsored nofollow noopener noreferrer" class="almanac-btn almanac-btn-secondary plan-btn-buy">官网选购 ↗</a>
          </div>
        </div>`;
}
