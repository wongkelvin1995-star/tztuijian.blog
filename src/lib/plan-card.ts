// Shared plan-card renderer: used at build time (SSG, crawlable default results)
// and in the browser (interactive filtering) so both outputs are identical.

export interface PlanItem {
  id: string;
  brandId: string;
  brandName: string;
  brandNameEn: string;
  order: number;
  orderCode: string;
  planName: string;
  cycle: string;
  totalPrice: number;
  monthlyAvg: number | null;
  effectiveMonthly: number;
  monthlyQuotaRaw: string | null;
  totalQuotaRaw: string | null;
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

export function getRankBadge(order: number, code: string): string {
  if (order === 1) return '🥇 TOP 01';
  if (order === 2) return '🥈 TOP 02';
  if (order === 3) return '🥉 TOP 03';
  if (order <= 12) return `🎖️ TOP ${String(order).padStart(2, '0')}`;
  return `#${code}`;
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
  const couponSnippet = p.brandCoupon
    ? `<span class="plan-coupon-badge" title="公开记录券码，未试券">🎟️ 券: ${p.brandCoupon.code} (${p.brandCoupon.discount || '常规'})</span>`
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
              <span class="plan-brand-sub">${p.brandNameEn || ''}</span>
            </h3>
            <div class="plan-main-name">${p.planName}</div>
          </div>
          <div class="card-price-block">${priceHtml}</div>
          <div class="card-specs-row">
            <div class="spec-cell">
              <span class="cell-label">可用额度</span>
              <strong class="cell-val">${quotaText}</strong>
            </div>
            <div class="spec-cell">
              <span class="cell-label">理论单价</span>
              <strong class="cell-val">${p.perGbRaw || '—'}</strong>
            </div>
          </div>
          ${couponSnippet ? `<div class="card-coupon-row">${couponSnippet}</div>` : ''}
          <div class="card-action-btns">
            <a href="${p.brandUrl}" class="almanac-btn almanac-btn-outline plan-btn-detail">查看品牌档案 →</a>
            <a href="${p.affiliateUrl}" target="_blank" rel="sponsored nofollow noopener noreferrer" class="almanac-btn almanac-btn-secondary plan-btn-buy">官网选购 ↗</a>
          </div>
        </div>`;
}

export function sortRecommend(plans: PlanItem[]): PlanItem[] {
  return [...plans].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.effectiveMonthly - b.effectiveMonthly;
  });
}
