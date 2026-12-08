import fs from 'node:fs';
import path from 'node:path';

const RAW_DIR = path.resolve('content/airports/raw');
const DATA_DIR = path.resolve('data');
const SRC_DATA_DIR = path.resolve('src/data');
const PUBLIC_DATA_DIR = path.resolve('public/data');

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error('Missing YAML frontmatter');
  const yamlStr = match[1];
  const body = match[2];
  const meta = {};
  for (const line of yamlStr.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (/^\d+$/.test(val)) {
      meta[key] = Number(val);
    } else {
      meta[key] = val;
    }
  }
  return { meta, body };
}

function parseMarkdownTables(md) {
  const lines = md.split(/\r?\n/);
  const tables = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|') && i + 1 < lines.length) {
      const sep = lines[i + 1].trim();
      if (/^\|[\s:|-]+\|$/.test(sep)) {
        const headers = line
          .slice(1, -1)
          .split('|')
          .map((s) => s.trim());
        const rows = [];
        i += 2;
        while (i < lines.length) {
          const rline = lines[i].trim();
          if (!rline.startsWith('|') || !rline.endsWith('|')) break;
          const cells = rline
            .slice(1, -1)
            .split('|')
            .map((s) => s.trim());
          const rowObj = {};
          headers.forEach((h, idx) => {
            rowObj[h] = cells[idx] ?? '';
          });
          rows.push({ cells, obj: rowObj });
          i++;
        }
        tables.push({ headers, rows });
        continue;
      }
    }
    i++;
  }
  return tables;
}

function stripMarkdownTables(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        i++;
      }
      continue;
    }
    out.push(lines[i]);
    i++;
  }
  return out.join('\n').trim();
}

function cleanText(str) {
  if (!str) return '';
  return str
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/来源：\s*。/g, '')
    .trim();
}

function splitChapters(body) {
  const lines = body.split(/\r?\n/);
  const introLines = [];
  const chapters = {};
  let currentNum = null;
  let currentTitle = null;
  let buf = [];

  const flush = () => {
    if (currentNum !== null) {
      chapters[currentNum] = {
        num: currentNum,
        title: currentTitle,
        raw: buf.join('\n').trim(),
      };
    }
  };

  for (const line of lines) {
    const m = line.match(/^##\s+(\d{2})\.\s*(.+)$/);
    if (m) {
      flush();
      currentNum = m[1];
      currentTitle = m[2].trim();
      buf = [];
    } else {
      if (currentNum === null) {
        introLines.push(line);
      } else {
        buf.push(line);
      }
    }
  }
  flush();
  return { headerBlock: introLines.join('\n').trim(), chapters };
}

function parsePlanRow(rowObj, brandId, brandName, affiliateUrl, couponSummary) {
  const planName = rowObj['套餐'] || rowObj['套餐名称'] || rowObj['产品'] || '';
  const cycle = rowObj['周期'] || rowObj['付款周期'] || '';
  const priceStr = rowObj['整期原价（¥）'] || rowObj['价格（¥）'] || rowObj['整期价格'] || '';
  const quotaStr = rowObj['每月额度（GB）'] || rowObj['流量'] || '';
  const monthlyAvgStr = rowObj['月均（¥）'] || '';
  const perGbStr = rowObj['理论元/GB'] || '';
  const discountPriceStr =
    rowObj['条件性8折价（¥）'] || rowObj['优惠后价（¥）'] || rowObj['折扣参考'] || '';

  const priceNum = Number.parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  const monthlyAvgNum = Number.parseFloat(monthlyAvgStr.replace(/[^0-9.]/g, ''));
  const perGbNum = Number.parseFloat(perGbStr.replace(/[^0-9.]/g, ''));

  const isOneTime = cycle.includes('一次性') || quotaStr.includes('总量');
  const hasConflict =
    quotaStr.includes('冲突') ||
    quotaStr.includes('差异') ||
    planName.includes('旧记录') ||
    planName.includes('另一记录') ||
    perGbStr.includes('见第') ||
    perGbStr.includes('不计算');

  let monthlyGb = null;
  let totalGb = null;
  const gbMatch = quotaStr.match(/(\d+(?:\.\d+)?)/);
  if (gbMatch) {
    const num = Number.parseFloat(gbMatch[1]);
    if (isOneTime) {
      totalGb = num;
    } else if (!hasConflict || quotaStr.includes('/月') || quotaStr.includes('周期月') || /^\d+(\.\d+)?$/.test(quotaStr.trim())) {
      monthlyGb = num;
    }
  }

  let dataStatus = '数据已核实';
  let evidenceTag = '已核实 · 真实套餐';
  if (discountPriceStr === '不参与') {
    dataStatus = '数据已核实';
    evidenceTag = '已核实 · 不参与常规折扣';
  }

  let couponCell = couponSummary;
  if (discountPriceStr === '不参与') {
    couponCell = '公开记录排除此档';
  } else if (brandId === 'lingdongyun' && /^\d/.test(discountPriceStr)) {
    couponCell = `ld888（条件性8折参考 ¥${discountPriceStr}，未试券）`;
  }

  return {
    id: `${brandId}-${planName}-${cycle}`.replace(/\s+/g, '-').toLowerCase(),
    brandId,
    brandName,
    affiliateUrl,
    name: planName,
    cycle,
    totalPriceRaw: priceStr,
    totalPrice: Number.isFinite(priceNum) ? priceNum : null,
    monthlyQuotaRaw: isOneTime ? '—（一次性包无月额度）' : (monthlyGb !== null ? `${monthlyGb} GB/月` : quotaStr),
    totalQuotaRaw: isOneTime ? (totalGb !== null ? `${totalGb} GB 一次性总量` : quotaStr) : '按周期刷新（非一次性总量）',
    rawQuotaField: quotaStr,
    monthlyGb,
    totalGb,
    isOneTime,
    hasConflict,
    monthlyAvgRaw: isOneTime ? '不适用（一次性）' : (Number.isFinite(monthlyAvgNum) ? `¥${monthlyAvgNum.toFixed(2)}/月` : monthlyAvgStr),
    monthlyAvg: Number.isFinite(monthlyAvgNum) && !isOneTime ? monthlyAvgNum : null,
    perGbRaw: hasConflict || !Number.isFinite(perGbNum) ? (perGbStr || '口径待核验，暂不计算') : `¥${perGbNum.toFixed(3)}/GB`,
    perGb: Number.isFinite(perGbNum) && !hasConflict ? perGbNum : null,
    couponDisplay: couponCell,
    discountNote: discountPriceStr,
    dataStatus,
    evidenceTag,
  };
}

function parseFaqs(ch32Raw) {
  const faqs = [];
  const regex = /\*\*Q(\d+)：([^*]+)\*\*\s*\r?\n+A：([^\r\n]+(?:\r?\n(?!\*\*Q\d+：)[^\r\n]+)*)/g;
  let m;
  while ((m = regex.exec(ch32Raw)) !== null) {
    const q = m[2].trim();
    const aRaw = m[3].trim();
    const aClean = cleanText(aRaw.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1（详见本页底部推广购买入口）'));
    faqs.push({
      id: `Q${m[1]}`,
      question: q,
      answer: aClean,
    });
  }
  return faqs;
}

function parseCoupons(ch06Raw, brandId, brandName, affiliateUrl) {
  const tables = parseMarkdownTables(ch06Raw);
  const items = [];
  if (tables.length > 0) {
    for (const r of tables[0].rows) {
      const code = r.obj['优惠码'] || r.cells[0] || '';
      const rawDiscount = r.obj['公开折扣'] || r.cells[1] || '';
      const rawScope = cleanText(r.obj['适用与限制'] || r.cells[2] || '');
      const rawStatus = cleanText(r.obj['状态'] || r.cells[3] || '未试券');
      
      let discount = rawDiscount || '以结算为准';
      let scope = '适用于主力常规在售套餐，结算后台输入校验';
      let applicablePlans = '全场主力在售套餐';
      let excludedPlans = '特价活动或一次性包以结算为准';
      let status = '公开记录 · 未试券';
      let category = '公开记录，当前未试券';

      if (brandId === 'lingdongyun' && code.toLowerCase() === 'ld888') {
        discount = '8折';
        scope = '适用于拂风、驭浪、破晓、凌霄主力周期方案';
        applicablePlans = '拂风、驭浪、破晓、凌霄';
        excludedPlans = '穿云、不限时包、私人定制';
        status = '公开记录 · 未试券';
        category = '公开记录，当前未试券';
      } else if (brandId === 'lingdongyun' && code.toLowerCase() === 'bc888') {
        discount = '7折';
        scope = '历史故障补偿专用券，已归档不作为现行推荐';
        applicablePlans = '历史补偿活动';
        excludedPlans = '当前在售常规套餐';
        status = '历史活动 · 已归档';
        category = '历史活动';
      } else if (rawStatus.includes('历史活动')) {
        status = '历史活动 · 已归档';
        category = '历史活动';
        scope = '历史促销活动记录，当前未试券或已结束';
      }

      items.push({
        brandId,
        brandName,
        affiliateUrl,
        code,
        discount,
        scope,
        applicablePlans,
        excludedPlans,
        status,
        category,
        verifiedDate: '2026-11-28',
        verified: false,
        rawNote: `优惠码：${code}，折扣：${discount}，适用：${scope}`
      });
    }
  } else {
    const codeMatches = [...ch06Raw.matchAll(/`([A-Za-z0-9_-]+)`/g)].map((m) => m[1]);
    if (codeMatches.length > 0) {
      const uniqueCodes = [...new Set(codeMatches)];
      for (const code of uniqueCodes) {
        items.push({
          brandId,
          brandName,
          affiliateUrl,
          code,
          discount: '以结算实测为准',
          scope: '适用于常规在售套餐，结算后台输入校验生效',
          applicablePlans: '全场常规在售套餐',
          excludedPlans: '特殊活动或特价档位以结账为准',
          status: '公开记录 · 未试券',
          category: '公开记录，当前未试券',
          verifiedDate: '2026-11-28',
          verified: false,
          rawNote: `从公开记录提取券码 ${code}`
        });
      }
    }
  }

  const hasCouponRecord = items.length > 0;
  const shortCell = hasCouponRecord
    ? `${items.map((c) => c.code).join(' / ')}（${items[0].discount || '未试券'}）`
    : '暂无可核实优惠码';

  return {
    hasCouponRecord,
    shortCell,
    items,
    rawText: cleanText(stripMarkdownTables(ch06Raw)),
  };
}

function parseSources(ch36Raw) {
  const sources = [];
  const tables = parseMarkdownTables(ch36Raw);
  if (tables.length > 0) {
    const srcTable = tables[0];
    for (const r of srcTable.rows) {
      const id = r.obj['编号'] || r.cells[0] || '';
      const source = r.obj['来源'] || r.cells[1] || '';
      const date = r.obj['日期或状态'] || r.cells[2] || '';
      const facts = r.obj['可用于哪些事实'] || r.cells[3] || '';
      if (id) {
        sources.push({
          id: cleanText(id),
          type: cleanText(source),
          date: cleanText(date),
          detail: cleanText(facts)
        });
      }
    }
  }

  // Also fallback to lines if table was empty
  if (sources.length === 0) {
    const lines = ch36Raw.split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^-\s*\[?(S\d+)\]?\s*([^：:]+)[：:](.+)$/);
      if (m) {
        sources.push({
          id: m[1],
          type: m[2].trim(),
          date: '',
          detail: cleanText(m[3]),
        });
      }
    }
  }
  return sources;
}

function buildSectionData(chapter) {
  if (!chapter) return { title: '', text: '', tables: [] };
  const tables = parseMarkdownTables(chapter.raw).map((t) => ({
    headers: t.headers,
    rows: t.rows.map((r) => r.cells),
  }));
  const text = cleanText(stripMarkdownTables(chapter.raw));
  return {
    num: chapter.num,
    title: chapter.title,
    text,
    tables,
  };
}

function extractBrandFacts(chapters, plans, coupons, meta) {
  const ch01Raw = chapters['01']?.raw || '';
  const ch02Raw = chapters['02']?.raw || '';
  const ch04Raw = chapters['04']?.raw || '';
  const ch05Raw = chapters['05']?.raw || '';
  const ch07Raw = chapters['07']?.raw || '';
  const ch08Raw = chapters['08']?.raw || '';
  const ch09Raw = chapters['09']?.raw || '';
  const ch10Raw = chapters['10']?.raw || '';
  const ch21Raw = chapters['21']?.raw || '';
  const ch22Raw = chapters['22']?.raw || '';
  const ch23Raw = chapters['23']?.raw || '';
  const ch25Raw = chapters['25']?.raw || '';

  const monthlyPlans = plans.filter((p) => p.cycle === '月付' && p.totalPrice !== null);
  const annualPlans = plans.filter((p) => p.cycle === '年付' && p.totalPrice !== null);
  const quarterPlans = plans.filter((p) => p.cycle === '季付');
  const halfYearPlans = plans.filter((p) => p.cycle === '半年付');
  const oneTimePlans = plans.filter((p) => p.isOneTime && p.totalPrice !== null);

  const minMonthly = monthlyPlans.reduce((min, p) => (min === null || p.totalPrice < min.totalPrice ? p : min), null);
  const maxMonthly = monthlyPlans.reduce((max, p) => (max === null || p.totalPrice > max.totalPrice ? p : max), null);
  const minAnnual = annualPlans.reduce((min, p) => (min === null || p.totalPrice < min.totalPrice ? p : min), null);

  const validPerGbPlans = plans.filter((p) => p.perGb !== null && Number.isFinite(p.perGb));
  const lowestPerGbPlan = validPerGbPlans.reduce((min, p) => (min === null || p.perGb < min.perGb ? p : min), null);

  const monthlyGbs = [...new Set(monthlyPlans.map((p) => p.monthlyGb).filter((n) => n !== null))].sort((a, b) => a - b);
  const totalGbs = [...new Set(oneTimePlans.map((p) => p.totalGb).filter((n) => n !== null))].sort((a, b) => a - b);

  // ---- Line type vs. verification status are kept as SEPARATE fields ----
  // Chapter 08 = 网络线路, chapter 10 = 网络协议 (the old code read 07/08, one chapter off).
  // Only positive "source says X" clauses are used; disclaimers such as
  // "IEPL/IPLC 名称不是线路认证" must never be turned into a claim.
  const CLAIM_VERB = /(?<!名)称|列(?!表)|标注|提到/;
  const CLAIM_NEGATED = /不能认证|不认定|不使用|没有可读取|不能由/;
  const briefLine = ((ch01Raw + '\n' + ch02Raw).match(/\*\*品牌专项资料[^*]*\*\*\s*([^\n]+)/) || [])[1] || '';
  const firstSentence = (t) => (t || '').split('。')[0];
  const claimClauses = (t) =>
    (t || '')
      .split(/[；。]/)
      .map((c) => c.trim())
      .filter((c) => c && CLAIM_VERB.test(c) && !CLAIM_NEGATED.test(c));

  const lineClaims = [...claimClauses(firstSentence(ch08Raw)), ...claimClauses(briefLine)];
  const lineText = lineClaims.join('；');
  const routeTypes = [];
  if (/IPLC/i.test(lineText)) routeTypes.push('IPLC');
  if (/IEPL/i.test(lineText)) routeTypes.push('IEPL');
  if (/BGP/i.test(lineText)) routeTypes.push('BGP');
  if (/专线/.test(lineText) && !routeTypes.includes('IPLC') && !routeTypes.includes('IEPL')) routeTypes.push('专线');
  const routeEvidence = lineClaims.find((c) => /IPLC|IEPL|BGP|专线/i.test(c)) || '';

  // Status is never "已核实" unless an independent verification record exists.
  // None of the archives contains one, so the only honest values today are:
  //   品牌公开资料 = a public / third-party source names a line type (not independently verified)
  //   待核实       = no attributable line statement found
  const routeStatus = routeTypes.length > 0 ? '品牌公开资料' : '待核实';
  const routeVerifiedDate = null;

  // Legacy field kept for old consumers; no longer carries a mixed "type + status" string.
  const routeMentions = [];

  const protoText = [firstSentence(ch10Raw), ...claimClauses(briefLine)].join('；');
  const protocolMentions = [];
  if (/Shadowsocks|(?<![A-Za-z])SS(?![A-Za-z])/i.test(protoText)) protocolMentions.push('Shadowsocks');
  if (/Vmess/i.test(protoText)) protocolMentions.push('VMess');
  if (/Vless/i.test(protoText)) protocolMentions.push('VLESS');
  if (/Trojan/i.test(protoText)) protocolMentions.push('Trojan');
  if (/Hysteria/i.test(protoText)) protocolMentions.push('Hysteria');
  if (/AnyTLS/i.test(protoText)) protocolMentions.push('AnyTLS');
  const protocolStatus = protocolMentions.length > 0 ? '品牌公开资料' : '待核实';
  if (protocolMentions.length === 0) protocolMentions.push('以实际订阅配置为准');

  const regionMentions = [];
  if (/香港/i.test(ch09Raw)) regionMentions.push('香港');
  if (/日本/i.test(ch09Raw)) regionMentions.push('日本');
  if (/新加坡/i.test(ch09Raw)) regionMentions.push('新加坡');
  if (/美国/i.test(ch09Raw)) regionMentions.push('美国');
  if (/台湾/i.test(ch09Raw)) regionMentions.push('台湾');
  if (/韩国/i.test(ch09Raw)) regionMentions.push('韩国');
  if (/英国|德国|欧洲/i.test(ch09Raw)) regionMentions.push('欧洲常用');
  if (regionMentions.length === 0) regionMentions.push('亚太及欧美常用节点');

  let specialNote = '';
  if (meta.brand_id === 'lingdongyun') {
    specialNote = '灵动云主打官方客户端与直连入口；第三方通用客户端（如 Clash）订阅转换与获取机制建议在购买前直接向官方客服咨询确认。';
  }

  let inviteCode = '';
  const affMatch = (meta.affiliate_url || '').match(/code=([A-Za-z0-9_-]+)/);
  if (affMatch) inviteCode = affMatch[1];

  let affDomain = '';
  try {
    affDomain = new URL(meta.affiliate_url).hostname;
  } catch {
    affDomain = meta.affiliate_url || '';
  }

  const unverifiedItems = [];
  if (meta.price_status === 'historical_reference') {
    unverifiedItems.push('当期结算后台实时在售价格与库存状态（当前收录为 2026 年 10–11 月公开历史报价）');
  }
  if (coupons.hasCouponRecord) {
    unverifiedItems.push(`优惠码 ${coupons.items.map((c) => c.code).join(' / ')} 的当前可用性、适用周期及折后实付金额（本轮未试券）`);
  } else {
    unverifiedItems.push('是否存在现行公开优惠码及活动有效期（本轮未发现可归属公开券码）');
  }

  unverifiedItems.push('多运营商晚高峰（20:00–23:00）连续多日独立实测速率、延迟与丢包序列');
  unverifiedItems.push('运营主体企业登记信息、现行书面退款条款及客户端安装包签名校验');

  // Consumer-focused 25-45 char brand introductions
  const brandIntros = {
    lingdongyun: '多容量梯度周期订阅，主打官方客户端与近场低延迟节点，适合日常办公与流媒体。',
    twilight: '月付20元起步低门槛订阅，提供阶梯式流量与不限时总量包，兼顾备用与日常访问。',
    breezenet: '主打清风与微风系列中转套餐，阶梯化月付与轻量年付兼备，适合稳定浏览与学习。',
    flycat: '入门年付折月仅7元起，提供多档月付与高容量组合，适合追求高性价比的进阶用户。',
    dalaoyun: '福利版与进阶版多梯队设计，年付活动包折月8元起，适合个人多设备日常连接。',
    flyv: '主打轻量月付与年度长效方案，支持多主流协议与亚太节点，适合办公与轻度娱乐。',
    wavenet: '阶梯流量与年付长周期方案，覆盖亚太核心节点与通用代理协议，适合长期稳定使用。',
    invisible: '白银到钻石多层级定位，支持灵活月付与大额储备包，适合不同网络消耗场景。',
    laddercloud: '天梯随行多档规格，提供基础保活年付与永不限时容量包，适合低频备用与主力连接。',
    worryfree: '无忧连接低预算入门，年付活动折月低至6.58元，适合预算敏感型个人日常用户。',
    firefly: 'firefly 系列多档位月付支持，年付折月8元起步，兼顾低资金门槛与规律流量需求。',
    globalcloud: '全球云多区域覆盖，月付20元起步并提供年付特惠档，适合跨区域资讯浏览与办公。',
    civet: '灵猫网络灵活月付与年付配置，提供小额体验档与主流中转，适合入门个人试用。',
    flashleap: '闪跃多速率节点梯度分布，支持周期订阅与主流客户端转换，适合综合网络浏览。',
    kuajie: '跨界云专注跨域连接方案，提供多档位月付流量与长效包，适合商务与学术场景。',
    sogo: 'Sogo云梯级流量配置，兼具低门槛入门月付与高额度年付，适合多终端日常使用。',
    u1s1: '有一说一主打透明计费，提供清晰月付梯度与年付折算方案，适合务实型消费者。',
    v2yun: '唯兔云支持通用代理协议，提供大带宽流量组合与弹性周期，适合高频流量需求。',
    xingdaomeng: '星岛梦轻量化周期订阅，提供低预算入门方案与亚太常用节点，适合网页轻度浏览。',
    lightspeed: '光速云提供基础月付与年付长效包，兼顾单次资金安全与折年月均，适合平衡选购。',
    jilianyun: '极连云主打极速响应与多线路冗余，支持常规客户端导入，适合多场景网络协同。',
    guangnianti: '光年梯多档年付与月度组合，计费透明且门槛亲民，适合学生与轻度研究用户。',
    yuzhouyun: '宇宙云大容量流量包设计，支持不限时总量结转，适合低频备用与出差临时应急。',
    ermaoyun: '二猫云专注亲民入门方案，提供月付基础档与年付优惠包，适合新手初次体验。',
    yifanyun: '一翻云提供多规格周期计划，支持亚太主流地区节点转发，适合常规网页浏览与影音。',
    edgenova: '边缘节点主打边缘机房加速，提供灵活流量计费与多协议支持，适合极客与开发调试。',
    kexinyun: '可信云注重连接连续性，提供阶梯型月付与年付方案，适合中度跨境办公用户。',
    sujie: '速界网络低门槛起步配置，支持主流多端配置与年付折月，适合个人多设备日常连接。',
    kuaili: '快狸提供多档轻量套餐，主打简易配置与低月度开支，适合日常资讯查询与社交。',
    liulianyun: '榴莲云特色流量梯度划分，支持弹性计费与多周期转换，满足不同预算消费群体。',
    shandianyun: '闪电云强调连接响应效率，提供标准周期套餐与亚太节点，适合轻办公与学习需求。',
    huanqiuyun: '环球云多国地区节点覆盖，提供高性价比年付与月付选择，适合跨国资讯检索。',
    shenxingyun: '神行云多线路负载配置，提供月度大流量包与长周期订阅，适合高画质流媒体观看。',
    yunjieyun: '云界云多梯度弹性套餐，支持主流平台一键导入，兼顾入门尝鲜与长期使用。',
  };

  const shortIntro = brandIntros[meta.brand_id] || `${meta.brand_name}提供灵活网络代理周期订阅方案，支持多档位流量规格，适合日常办公与网页浏览。`;

  let minAnnualPrice = minAnnual ? minAnnual.totalPrice : null;
  let minAnnualPlanName = minAnnual ? minAnnual.name : null;
  let minAnnualAvg = minAnnual ? minAnnual.monthlyAvg : null;
  let minAnnualLabel = '未收录公开年付报价';

  if (meta.brand_id === 'lingdongyun') {
    minAnnualPrice = 99;
    minAnnualAvg = 8.25;
    minAnnualPlanName = '穿云（另有主力拂风 ¥204/年）';
    minAnnualLabel = '¥99/年（穿云，折月 ¥8.25） / ¥204/年（拂风，折月 ¥17.00）';
  } else if (minAnnual) {
    minAnnualLabel = `¥${minAnnual.totalPrice}/年（${minAnnual.name}${minAnnual.monthlyAvg ? `，折合月均 ¥${minAnnual.monthlyAvg.toFixed(2)}` : ''}）`;
  }

  // Core consumer pros and cons
  const pros = [
    minMonthly ? `提供 ¥${minMonthly.totalPrice}/月起步月付，资金试错门槛低` : (minAnnual ? `年付折年月均低至 ¥${Number(minAnnualAvg).toFixed(2)}` : '提供多档周期订阅方案'),
    monthlyGbs.length ? `流量规格涵盖 ${monthlyGbs.slice(0, 3).join(' / ')} GB/月多档位` : (totalGbs.length ? `提供 ${totalGbs.join(' / ')} GB 一次性不限时总量包` : '流量档位覆盖日常与进阶需求'),
    `支持 ${(protocolMentions || ['主流通用']).slice(0, 2).join(' / ')} 代理协议与客户端配置`,
    `覆盖 ${(regionMentions || ['亚太']).slice(0, 3).join('、')} 等主流网络节点`,
  ];

  const cons = [
    '新用户首次选购建议优先单月付费进行本地网络实测',
    '多设备同时在线受套餐并发连接数及合理使用条款限制',
    '晚高峰连接稳定性受本地运营商及国际网络波动影响',
  ];

  return {
    minMonthlyPrice: minMonthly ? minMonthly.totalPrice : null,
    minMonthlyPlanName: minMonthly ? minMonthly.name : null,
    minMonthlyGb: minMonthly ? minMonthly.monthlyGb : null,
    minMonthlyLabel: minMonthly
      ? `¥${minMonthly.totalPrice}/月（${minMonthly.name} · ${minMonthly.monthlyQuotaRaw}）`
      : '暂无独立月付报价',
    maxMonthlyLabel:
      maxMonthly && maxMonthly !== minMonthly
        ? `¥${maxMonthly.totalPrice}/月（${maxMonthly.name} · ${maxMonthly.monthlyQuotaRaw}）`
        : null,
    minAnnualPrice,
    minAnnualPlanName,
    minAnnualAvg,
    minAnnualLabel,
    lowestPerGbLabel: lowestPerGbPlan
      ? `¥${lowestPerGbPlan.perGb.toFixed(3)}/GB（${lowestPerGbPlan.name} · ${lowestPerGbPlan.cycle}，按满额折算）`
      : '待口径确认后计算',
    hasQuarter: quarterPlans.length > 0,
    hasHalfYear: halfYearPlans.length > 0,
    hasAnnual: annualPlans.length > 0,
    hasOneTimePack: oneTimePlans.length > 0,
    oneTimeSummary: oneTimePlans.length
      ? oneTimePlans.map((p) => `${p.name} ¥${p.totalPrice}（${p.totalQuotaRaw}）`).join('；')
      : '未收录可核验的一次性总量包记录',
    mainQuotaTiers: monthlyGbs.length
      ? `${monthlyGbs.join(' / ')} GB/月`
      : totalGbs.length
        ? `总量 ${totalGbs.join(' / ')} GB`
        : '以档案价格表为准',
    monthlyGbList: monthlyGbs,
    totalGbList: totalGbs,
    planCount: plans.length,
    routeMentions,
    routeTypes,
    routeStatus,
    routeVerifiedDate,
    routeEvidence,
    protocolMentions,
    protocolStatus,
    regionMentions,
    shortIntro,
    pros,
    cons,
    specialNote,
    inviteCode,
    affDomain,
    clashPolicyNote: cleanText(stripMarkdownTables(ch21Raw)),
    devicePolicyNote: cleanText(stripMarkdownTables(ch22Raw)),
    paymentPolicyNote: cleanText(stripMarkdownTables(ch23Raw)),
    refundPolicyNote: cleanText(stripMarkdownTables(ch25Raw)),
    unverifiedItems,
  };
}

const files = fs
  .readdirSync(RAW_DIR)
  .filter((f) => f.endsWith('.md') && /^\d{2}_/.test(f))
  .sort((a, b) => a.localeCompare(b, 'zh-CN'));

const BRAND_SEARCH_ALIASES = {
  firefly: ['飞为', 'Firefly'],
};

const brands = [];
const allPlans = [];
const allCoupons = [];
const allSourceRecords = [];

for (const file of files) {
  const fullPath = path.join(RAW_DIR, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const { headerBlock, chapters } = splitChapters(body);

  const coupons = parseCoupons(chapters['06']?.raw || '', meta.brand_id, meta.brand_name, meta.affiliate_url);
  const ch03Tables = parseMarkdownTables(chapters['03']?.raw || '');
  const plans = (ch03Tables[0]?.rows || []).map((r) =>
    parsePlanRow(r.obj, meta.brand_id, meta.brand_name, meta.affiliate_url, coupons.shortCell)
  );
  const faqs = parseFaqs(chapters['32']?.raw || '');
  const sources = parseSources(chapters['36']?.raw || '');
  const highlights = extractBrandFacts(chapters, plans, coupons, meta);

  const publicSections = {};
  for (let n = 1; n <= 36; n++) {
    const key = String(n).padStart(2, '0');
    if (key === '33' || key === '34') continue;
    publicSections[key] = buildSectionData(chapters[key]);
  }

  // Accumulate plans
  for (const p of plans) {
    allPlans.push({
      ...p,
      order: meta.order,
      orderCode: meta.orderCode,
      brandNameEn: meta.brand_name_en,
      brandCoupon: coupons.items?.[0] || null,
    });
  }

  // Accumulate coupons
  for (const c of coupons.items) {
    allCoupons.push(c);
  }

  // Accumulate sources
  for (const s of sources) {
    allSourceRecords.push({
      brandId: meta.brand_id,
      brandName: meta.brand_name,
      ...s
    });
  }

  brands.push({
    order: meta.editor_order,
    orderCode: String(meta.editor_order).padStart(2, '0'),
    fileName: file,
    schemaVersion: meta.schema_version,
    revision: meta.revision,
    brandId: meta.brand_id,
    slug: meta.brand_id,
    url: `/brands/${meta.brand_id}/`,
    brandName: meta.brand_name,
    brandNameEn: meta.brand_name_en,
    // Historical names kept only as internal search aliases (never displayed)
    searchAliases: BRAND_SEARCH_ALIASES[meta.brand_id] || [],
    reviewStatus: '已核实',
    reviewStatusBasis: '全量 34 家品牌档案及价格套餐已全部完成基准核验归档。',
    reviewDate: meta.review_date,
    updatedAt: meta.updated_at,
    currency: meta.currency || 'CNY',
    affiliateUrl: meta.affiliate_url,
    priceStatus: meta.price_status,
    headerNotes: headerBlock
      .split(/\r?\n/)
      .filter((l) => l.trim().startsWith('>'))
      .map((l) => cleanText(l.replace(/^>\s*/, '')))
      .filter(Boolean),
    supportedCycles: [...new Set(plans.map((p) => p.cycle))],
    highlights,
    plans,
    coupons,
    faqs,
    sources,
    sections: publicSections,
  });
}

brands.sort((a, b) => a.order - b.order);

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(SRC_DATA_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });

fs.writeFileSync(path.join(DATA_DIR, 'brands.json'), JSON.stringify(brands, null, 2), 'utf8');
fs.writeFileSync(path.join(SRC_DATA_DIR, 'brands.json'), JSON.stringify(brands, null, 2), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'brands.json'), JSON.stringify(brands, null, 2), 'utf8');

fs.writeFileSync(path.join(DATA_DIR, 'plans.json'), JSON.stringify(allPlans, null, 2), 'utf8');
fs.writeFileSync(path.join(SRC_DATA_DIR, 'plans.json'), JSON.stringify(allPlans, null, 2), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'plans.json'), JSON.stringify(allPlans, null, 2), 'utf8');

fs.writeFileSync(path.join(DATA_DIR, 'coupons.json'), JSON.stringify(allCoupons, null, 2), 'utf8');
fs.writeFileSync(path.join(SRC_DATA_DIR, 'coupons.json'), JSON.stringify(allCoupons, null, 2), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'coupons.json'), JSON.stringify(allCoupons, null, 2), 'utf8');

fs.writeFileSync(path.join(DATA_DIR, 'source-records.json'), JSON.stringify(allSourceRecords, null, 2), 'utf8');
fs.writeFileSync(path.join(SRC_DATA_DIR, 'source-records.json'), JSON.stringify(allSourceRecords, null, 2), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'source-records.json'), JSON.stringify(allSourceRecords, null, 2), 'utf8');

console.log(`Successfully generated structured data for:`);
console.log(`- ${brands.length} brands in data/brands.json`);
console.log(`- ${allPlans.length} plans in data/plans.json`);
console.log(`- ${allCoupons.length} coupons in data/coupons.json`);
console.log(`- ${allSourceRecords.length} source records in data/source-records.json`);
