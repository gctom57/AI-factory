// Step 6 (also reused by steps 7 and 8): load pages in headless Chrome through CDP, save the rendered DOM
// (document.documentElement.outerHTML) and print extractions computed in the page by this script's own code.
// usage: node 06-dom.mjs <outPrefix> <base> <path>...   (paths like / or /work-items/002)
import { writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { launch, WORK } from './cdplib.mjs';

const [, , outPrefix, base, ...paths] = process.argv;
const REPO = path.join(WORK, 'repo');

export const EXTRACT = String.raw`(() => {
  const T = (e) => e ? e.textContent.replace(/\s+/g, ' ').trim() : null;
  const out = { url: location.pathname + location.search + location.hash, documentTitle: document.title };
  out.matElements = [...document.querySelectorAll('*')].filter((e) => e.tagName.toLowerCase().startsWith('mat-')).length;
  out.backticksInBodyInnerText = (document.body.innerText.match(/\x60/g) || []).length;
  // hashes / dates split over lines: for each match in visible text nodes, count distinct line boxes
  const split = []; let checked = 0;
  const walker = document.createTreeWalker(document.querySelector('app-root') || document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const re = /\b[0-9a-f]{7}\b|\b\d{4}-\d{2}-\d{2}\b/g; let m;
    while ((m = re.exec(n.data))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const rects = [...r.getClientRects()].filter((x) => x.width > 0);
      if (rects.length === 0) continue;
      checked++;
      const tops = new Set(rects.map((x) => Math.round(x.top)));
      if (tops.size > 1) split.push({ text: m[0], lines: tops.size, parent: n.parentElement.tagName.toLowerCase() + '.' + n.parentElement.className });
    }
  }
  out.hashDateMatchesChecked = checked; out.hashDateMatchesOnMoreThanOneLine = split;
  const ov = document.querySelector('.sf-line');
  if (ov) {
    out.page = 'overview';
    out.title = T(document.querySelector('h1'));
    out.summary = T(document.querySelector('#summary'));
    const lg = document.querySelector('#summary a'); out.summaryLink = lg ? lg.getAttribute('href') : null;
    const lw = document.querySelector('#summary .sf-wait'); out.summaryWaitClass = lw ? lw.className : null;
    out.readAt = T(document.querySelector('.sf-read-at'));
    out.stationGroupLabel = ov.getAttribute('aria-label');
    out.stations = [...ov.querySelectorAll('.sf-station')].map((b) => ({ id: b.dataset.station, label: T(b.querySelector('.sf-station-label')), count: T(b.querySelector('.sf-station-n')), badge: T(b.querySelector('.sf-who')) || '', pressed: b.getAttribute('aria-pressed') }));
    out.filters = [...document.querySelectorAll('.sf-seg-btn')].map((b) => ({ text: T(b), pressed: b.getAttribute('aria-pressed') }));
    out.clearFilters = T(document.querySelector('.sf-clear'));
    out.legend = [...document.querySelectorAll('.sf-legend li')].map((li) => li.dataset.status + ': ' + T(li));
    out.headers = [...document.querySelectorAll('.sf-table thead th')].map(T);
    out.rows = [...document.querySelectorAll('.sf-table tbody tr')].map((tr) => {
      const next = tr.querySelector('.sf-c-next');
      const who = next.querySelector('.sf-who');
      const waits = [...next.querySelectorAll('.sf-wait')];
      return {
        id: T(tr.querySelector('.sf-c-id')), shippedClass: tr.classList.contains('is-shipped'),
        title: T(tr.querySelector('.sf-c-title')), titleHref: tr.querySelector('.sf-c-title a')?.getAttribute('href') ?? null,
        stage: T(tr.querySelector('.sf-c-stage')), stageTitleAttr: tr.querySelector('.sf-c-stage').getAttribute('title'),
        next: { full: T(next), badge: who ? T(who) : null, badgeActor: who ? who.dataset.actor : null, badgeClass: who ? who.className : null, text: T(next.querySelector('.sf-next-text')), waits: waits.map((w) => ({ text: T(w), cls: w.className })) },
        gates: [...tr.querySelectorAll('.sf-c-gate')].map((td) => { const st = td.querySelector('.sf-st'); return { gate: td.dataset.gate, status: st?.dataset.status, tag: st?.tagName, href: st?.getAttribute('href'), title: st?.getAttribute('title'), ariaLabel: st?.getAttribute('aria-label'), label: T(st?.querySelector('.sf-st-label')) }; }),
        evidence: { text: T(tr.querySelector('.sf-c-ev')), href: tr.querySelector('.sf-c-ev a')?.getAttribute('href') ?? null },
      };
    });
    out.noRowsMessage = T(document.querySelector('#no-rows'));
    out.footnote = T(document.querySelector('.sf-foot'));
    return out;
  }
  if (document.querySelector('.sf-gates') || document.querySelector('.sf-back')) {
    out.page = 'evidence';
    const back = document.querySelector('.sf-back a'); out.back = { text: T(back), href: back?.getAttribute('href') };
    out.meta = T(document.querySelector('.sf-item-meta'));
    out.h1 = T(document.querySelector('h1'));
    out.nextStep = T(document.querySelector('.sf-item-next'));
    const sl = document.querySelector('.sf-status-link'); out.statusLink = sl ? { text: T(sl), href: sl.getAttribute('href') } : null;
    out.readAt = T(document.querySelector('.sf-item-links .sf-read-at'));
    out.notFound = [...document.querySelectorAll('.page > p')].map(T).filter((t) => /not found/i.test(t));
    const entry = (li) => ({ kind: li.dataset.kind, outcome: li.dataset.outcome ?? null, dot: li.querySelector('.sf-dot')?.className,
      title: T(li.querySelector('.sf-ev-title')), hrefs: [...li.querySelectorAll('.sf-ev-title a, a.sf-ev-title')].map((a) => a.getAttribute('href')),
      titleCode: [...li.querySelectorAll('.sf-ev-title code')].map(T), ref: T(li.querySelector('.sf-ev-ref')), refCode: [...li.querySelectorAll('.sf-ev-ref code')].map(T), meta: T(li.querySelector('.sf-ev-meta')) });
    out.cards = [...document.querySelectorAll('.sf-gates > article.sf-gate')].map((a) => { const st = a.querySelector('.sf-gate-head .sf-st'); return {
      id: a.id, heading: T(a.querySelector('h2')), isTarget: a.classList.contains('is-target'), status: st?.dataset.status, statusTag: st?.tagName, statusTitle: st?.getAttribute('title'), statusLabel: T(st?.querySelector('.sf-st-label')),
      question: T(a.querySelector('.sf-gate-what')), emptyNote: T(a.querySelector(':scope > .sf-note')), entries: [...a.querySelectorAll('li.sf-ev')].map(entry) }; });
    out.otherStages = [...document.querySelectorAll('#other-stages .sf-stage-group')].map((g) => ({ stage: g.dataset.stage, heading: T(g.querySelector('h3')), entries: [...g.querySelectorAll('li.sf-ev')].map(entry) }));
    out.historyCount = document.querySelectorAll('#history .sf-history > li').length;
    out.history = [...document.querySelectorAll('#history .sf-history > li')].map(T);
    out.cardOrder = [...document.querySelectorAll('.page article.sf-gate, .page section.sf-gate')].map((e) => e.id);
    return out;
  }
  if (document.querySelector('.breadcrumb')) {
    out.page = 'file';
    out.breadcrumb = [...document.querySelectorAll('.breadcrumb li')].map((li) => ({ text: T(li), href: li.querySelector('a')?.getAttribute('href') ?? null, current: li.getAttribute('aria-current') }));
    const raw = document.querySelector('.raw-link'); out.raw = raw ? { text: T(raw), href: raw.getAttribute('href') } : null;
    const a = document.querySelector('article.markdown-body');
    out.article = !!a;
    if (a) {
      for (const t of ['h1', 'h2', 'h3', 'h4', 'table', 'thead', 'th', 'td', 'code', 'pre', 'blockquote', 'a', 'img', 'script']) out['count_' + t] = a.querySelectorAll(t).length;
      out.firstHeading = T(a.querySelector('h1,h2'));
      out.headings = [...a.querySelectorAll('h1,h2,h3')].map((h) => h.tagName + '#' + h.id + ' ' + T(h));
      out.textHasPipeDashes = a.textContent.includes('|---|');
      out.textHasDoubleStar = a.textContent.includes('**');
      out.firstTableBorder = a.querySelector('table td') ? getComputedStyle(a.querySelector('table td')).borderTopWidth + ' ' + getComputedStyle(a.querySelector('table td')).borderTopStyle : null;
      out.codeFont = a.querySelector('code') ? getComputedStyle(a.querySelector('code')).fontFamily : null;
      out.firstBlockquote = T(a.querySelector('blockquote'))?.slice(0, 200) ?? null;
    }
    const pre = document.querySelector('pre.text-file');
    out.textPre = !!pre;
    if (pre) { out.preText = pre.textContent; out.preFont = getComputedStyle(pre).fontFamily; out.preChildElements = pre.children.length; }
    out.alert = T(document.querySelector('[role=alert]'));
    return out;
  }
  out.page = 'unknown'; out.bodyText = T(document.body).slice(0, 500);
  return out;
})()`;

async function main() {
  const b = await launch();
  const all = [];
  try {
  for (const p of paths) {
    b.events.length = 0;
    await b.load(base + p);
    const html = await b.evaluate('document.documentElement.outerHTML');
    const name = `${outPrefix}-${p === '/' ? 'overview' : p.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '')}.html`;
    writeFileSync(name, html);
    const x = await b.evaluate(EXTRACT);
    if (x.textPre) {
      // compare the <pre> text with the file on disk; normalise \r+\n to \n on both
      const rel = decodeURIComponent(p.replace(/^\/view\//, ''));
      const disk = readFileSync(path.join(REPO, 'docs', 'work-items', rel), 'utf8');
      const norm = (s) => s.replace(/\r+\n/g, '\n');
      x.preVsDisk = { diskBytes: Buffer.byteLength(disk), diskHasCRLF: disk.includes('\r\n'), preLength: x.preText.length, equalAfterNormalising: norm(x.preText) === norm(disk), equalRaw: x.preText === disk, equalIgnoringOneTrailingNewline: norm(x.preText).replace(/\n$/, '') === norm(disk).replace(/\n$/, '') };
      x.preTextFirst200 = x.preText.slice(0, 200);
      delete x.preText;
    }
    all.push({ path: p, events: b.events.slice(), ...x });
    writeFileSync(`${outPrefix}-extract.json`, JSON.stringify(all, null, 2));
    console.log(`\n== ${base}${p}  (DOM saved: ${path.basename(name)}, ${html.length} chars)`);
    console.log(JSON.stringify(x, null, 2));
    console.log('events:');
    for (const e of b.events) console.log('  ' + e);
  }
  } finally { await b.close(); }
}
if (import.meta.url.endsWith(path.basename(process.argv[1]))) await main();
