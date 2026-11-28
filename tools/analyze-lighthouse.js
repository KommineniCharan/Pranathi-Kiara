const fs = require('fs');
const r = JSON.parse(fs.readFileSync('lighthouse-investigate.json', 'utf8'));

function summarizeItems(items) {
  if (!Array.isArray(items)) return items || null;
  return items.slice(0, 8).map((it) => {
    if (!it || typeof it !== 'object') return it;
    const o = {};
    for (const k of [
      'url', 'wastedMs', 'wastedBytes', 'totalBytes', 'transferSize',
      'mainThreadTime', 'blockingTime', 'entity', 'groupLabel', 'duration',
      'total', 'scripting', 'label', 'source', 'subItems',
    ]) {
      if (it[k] !== undefined) o[k] = it[k];
    }
    if (it.node) {
      o.node = it.node.snippet || it.node.nodeLabel;
      o.selector = it.node.selector;
      o.explanation = it.node.explanation;
    }
    if (it.subItems && it.subItems.items) {
      o.sub = it.subItems.items.slice(0, 5).map((s) => ({
        url: s.url, blockingTime: s.blockingTime, transferSize: s.transferSize,
        mainThreadTime: s.mainThreadTime,
      }));
    }
    return Object.keys(o).length ? o : it;
  });
}

const out = {
  fetchTime: r.fetchTime,
  lighthouseVersion: r.lighthouseVersion,
  requestedUrl: r.requestedUrl,
  scores: {},
  metrics: {},
  failed: [],
  informative: [],
};

for (const c of ['performance', 'best-practices']) {
  out.scores[c] = Math.round(r.categories[c].score * 100);
  for (const ref of r.categories[c].auditRefs) {
    const a = r.audits[ref.id];
    if (!a) continue;
    const failed = a.score !== null && a.score < 1;
    if (!failed) continue;
    out.failed.push({
      category: c,
      id: ref.id,
      title: a.title,
      score: a.score,
      weight: ref.weight,
      displayValue: a.displayValue || null,
      items: summarizeItems(a.details && a.details.items),
    });
  }
}

const metricIds = [
  'first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time',
  'cumulative-layout-shift', 'speed-index', 'interactive', 'server-response-time',
  'bootup-time', 'mainthread-work-breakdown', 'render-blocking-resources',
  'unused-javascript', 'unused-css-rules', 'third-party-summary',
  'uses-responsive-images', 'total-byte-weight', 'network-requests',
  'prioritize-lcp-image', 'lcp-lazy-loaded', 'font-display',
  'uses-rel-preconnect', 'legacy-javascript', 'dom-size',
  'long-tasks', 'efficient-animated-content', 'unsized-images',
  'redirects', 'uses-text-compression', 'modern-image-formats',
];

for (const id of metricIds) {
  const a = r.audits[id];
  if (!a) continue;
  out.informative.push({
    id,
    title: a.title,
    score: a.score,
    displayValue: a.displayValue || null,
    numericValue: a.numericValue,
    items: summarizeItems(a.details && a.details.items),
  });
}

const lcpEl = r.audits['largest-contentful-paint-element'];
out.lcpElement = summarizeItems(lcpEl && lcpEl.details && lcpEl.details.items);

const insight = r.audits['lcp-breakdown-insight'] || r.audits['lcp-discovery-insight'];
if (insight) {
  out.lcpInsight = {
    title: insight.title,
    description: (insight.description || '').slice(0, 300),
    items: summarizeItems(insight.details && insight.details.items),
  };
}

const errors = r.audits['errors-in-console'];
out.consoleErrors = {
  score: errors && errors.score,
  items: summarizeItems(errors && errors.details && errors.details.items),
};

const issues = r.audits['inspector-issues'];
out.inspectorIssues = {
  score: issues && issues.score,
  items: summarizeItems(issues && issues.details && issues.details.items),
};

const cookies = r.audits['third-party-cookies'];
out.thirdPartyCookies = {
  score: cookies && cookies.score,
  items: summarizeItems(cookies && cookies.details && cookies.details.items),
};

const https = r.audits['is-on-https'];
out.https = { score: https && https.score, title: https && https.title, items: summarizeItems(https && https.details && https.details.items) };

const imageAsp = r.audits['image-aspect-ratio'];
out.imageAspectRatio = {
  score: imageAsp && imageAsp.score,
  items: summarizeItems(imageAsp && imageAsp.details && imageAsp.details.items),
};

fs.writeFileSync('lighthouse-analysis.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify({
  scores: out.scores,
  failedCount: out.failed.length,
  failedIds: out.failed.map((f) => `${f.category}:${f.id}(${f.score}) ${f.displayValue || ''}`),
  metrics: Object.fromEntries(
    ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'speed-index', 'cumulative-layout-shift', 'server-response-time']
      .map((id) => {
        const a = r.audits[id];
        return [id, a && a.displayValue];
      }),
  ),
}, null, 2));
