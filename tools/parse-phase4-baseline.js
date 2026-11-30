const r = require('../lighthouse-phase4-baseline.json');
const c = r.categories;
const a = r.audits;
const net = a['network-requests'].details.items;
const lcpEl = a['largest-contentful-paint-element'];
const phases = lcpEl.details.items[1]?.items || [];
const node = lcpEl.details.items[0]?.items?.[0]?.node;

function stripUrl(u) {
  return String(u || '')
    .replace('http://localhost/kiara/', '')
    .replace(/^https?:\/\//, '')
    .slice(0, 90);
}

const bpFails = [];
for (const ref of c['best-practices'].auditRefs) {
  const x = a[ref.id];
  if (!x) continue;
  if (x.score === 1 || x.score === null) continue;
  bpFails.push({
    id: ref.id,
    weight: ref.weight,
    score: x.score,
    title: x.title,
    display: x.displayValue || null,
    items: (x.details?.items || []).slice(0, 4).map((i) => ({
      url: i.url ? stripUrl(i.url) : undefined,
      label: i.node?.snippet || i.label || i.issue || i.href || i.source || undefined,
      description: i.description || i.subItems?.items?.[0]?.description || undefined,
    })),
  });
}

const out = {
  scores: {
    perf: Math.round(c.performance.score * 100),
    a11y: Math.round(c.accessibility.score * 100),
    bp: Math.round(c['best-practices'].score * 100),
    seo: Math.round(c.seo.score * 100),
  },
  metrics: {
    FCP: a['first-contentful-paint'].displayValue,
    LCP: a['largest-contentful-paint'].displayValue,
    TBT: a['total-blocking-time'].displayValue,
    CLS: a['cumulative-layout-shift'].displayValue,
    SI: a['speed-index'].displayValue,
  },
  lcp: {
    snippet: node?.snippet,
    selector: node?.selector,
    rect: node?.boundingRect,
    phases,
  },
  renderBlocking: (a['render-blocking-resources'].details?.items || []).map((i) => ({
    url: stripUrl(i.url),
    wastedMs: i.wastedMs,
    bytes: i.totalBytes,
  })),
  criticalRequestChains: a['critical-request-chains']?.displayValue || null,
  fontDisplayScore: a['font-display']?.score,
  preloadLcp: a['prioritize-lcp-image']?.score,
  unusedCss: a['unused-css-rules']?.displayValue,
  unusedJs: a['unused-javascript']?.displayValue,
  mainthread: a['mainthread-work-breakdown']?.displayValue,
  bpFails,
  weightKiB: Math.round(net.reduce((s, i) => s + (i.transferSize || 0), 0) / 1024),
  requests: net.length,
  heroRelated: net
    .filter((i) => /banner1|main\.css|tokens|responsive|fonts\.google|fonts\.gstatic|premium|bootstrap/i.test(i.url))
    .map((i) => ({
      url: stripUrl(i.url),
      size: i.transferSize,
      pri: i.priority,
      start: Math.round(i.networkRequestTime),
      end: Math.round(i.networkEndTime),
      mime: i.mimeType,
    })),
  thirdParty: (a['third-party-summary']?.details?.items || []).map((i) => ({
    e: i.entity,
    b: Math.round(i.blockingTime || 0),
    t: Math.round((i.transferSize || 0) / 1024),
  })),
  bootup: (a['bootup-time']?.details?.items || []).slice(0, 10).map((i) => ({
    u: stripUrl(i.url),
    t: Math.round(i.total),
    s: Math.round(i.scripting),
  })),
  hasGsap: net.some((i) => /gsap|lenis/i.test(i.url)),
  hasGtm: net.some((i) => /gtm\.js|googletagmanager/i.test(i.url)),
  hasKenyt: net.some((i) => /kenyt/i.test(i.url)),
};

console.log(JSON.stringify(out, null, 2));
