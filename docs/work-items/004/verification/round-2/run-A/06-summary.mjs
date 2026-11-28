// Compact text view of an *-extract.json written by 06-dom.mjs (no judgement, just a denser layout).
// usage: node 06-summary.mjs <extract.json>
import { readFileSync } from 'node:fs';
const all = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const J = JSON.stringify;
for (const x of all) {
  console.log(`\n### ${x.path}  (page type: ${x.page}; url after load: ${x.url}; mat- elements: ${x.matElements}; backticks in body innerText: ${x.backticksInBodyInnerText}; hash/date matches checked: ${x.hashDateMatchesChecked}, on >1 line: ${J(x.hashDateMatchesOnMoreThanOneLine)})`);
  const ev = x.events.filter((e) => !e.startsWith('REQUEST'));
  console.log(`events other than requests: ${ev.length ? J(ev) : 'none'}; requests: ${x.events.filter((e) => e.startsWith('REQUEST')).length}`);
  if (x.page === 'overview') {
    console.log(`title: ${J(x.title)}\nsummary: ${J(x.summary)} (longest-wait link ${x.summaryLink}, wait class ${J(x.summaryWaitClass)})\nread at: ${J(x.readAt)}`);
    console.log('stations: ' + x.stations.map((s) => `${s.label} ${s.count}${s.badge ? ` [${s.badge}]` : ''} (pressed=${s.pressed})`).join(' | '));
    console.log('filters: ' + x.filters.map((f) => `${f.text} (pressed=${f.pressed})`).join(' | ') + `; Clear filters: ${J(x.clearFilters)}`);
    console.log('legend: ' + x.legend.join(' | '));
    console.log('headers: ' + x.headers.join(' | '));
    console.log(`no-rows message: ${J(x.noRowsMessage)}`);
    for (const r of x.rows) {
      console.log(`- row ${r.id} (is-shipped=${r.shippedClass}) title ${J(r.title)} -> ${r.titleHref}; stage ${J(r.stage)} title=${J(r.stageTitleAttr)}`);
      console.log(`    next: badge=${J(r.next.badge)} (actor=${r.next.badgeActor}, class=${J(r.next.badgeClass)}) text=${J(r.next.text)} waits=${J(r.next.waits)}`);
      for (const g of r.gates) console.log(`    gate ${g.gate}: data-status=${g.status} <${g.tag}> label=${J(g.label)} href=${g.href} title=${J(g.title)} aria-label=${J(g.ariaLabel)}`);
      console.log(`    evidence: ${J(r.evidence.text)} -> ${r.evidence.href}`);
    }
    console.log(`footnote: ${J(x.footnote)}`);
  } else if (x.page === 'evidence') {
    console.log(`back: ${J(x.back)}\nmeta: ${J(x.meta)}\nh1: ${J(x.h1)}\nnext step: ${J(x.nextStep)}\nstatus link: ${J(x.statusLink)}\nread at: ${J(x.readAt)}\nnot-found text: ${J(x.notFound)}`);
    console.log(`card order: ${x.cardOrder.join(', ')}`);
    const ent = (e) => `      ${e.kind}${e.outcome ? '/' + e.outcome : ''} [dot ${e.dot}] title=${J(e.title)} hrefs=${J(e.hrefs)} code-in-title=${J(e.titleCode)} ref=${J(e.ref)} code-in-ref=${J(e.refCode)} meta=${J(e.meta)}`;
    for (const c of x.cards) {
      console.log(`- card #${c.id} heading=${J(c.heading)} status=${c.status} <${c.statusTag}> label=${J(c.statusLabel)} title=${J(c.statusTitle)} is-target=${c.isTarget}`);
      console.log(`    question: ${J(c.question)}; empty note: ${J(c.emptyNote)}; entries: ${c.entries.length}`);
      for (const e of c.entries) console.log(ent(e));
    }
    console.log('Other stages:');
    for (const g of x.otherStages) { console.log(`  group ${g.stage} heading=${J(g.heading)} entries=${g.entries.length}`); for (const e of g.entries) console.log(ent(e)); }
    console.log(`history lines: ${x.historyCount}`);
    x.history.forEach((h, i) => console.log(`  ${i + 1}. ${h}`));
  } else if (x.page === 'file') {
    console.log(`breadcrumb: ${J(x.breadcrumb)}\nraw: ${J(x.raw)}\narticle: ${x.article}; text pre: ${x.textPre}; alert: ${J(x.alert)}`);
    if (x.article) {
      console.log(Object.keys(x).filter((k) => k.startsWith('count_')).map((k) => `${k.slice(6)}=${x[k]}`).join(' '));
      console.log(`first heading: ${J(x.firstHeading)}\nheadings: ${J(x.headings)}\ntext has "|---|": ${x.textHasPipeDashes}; text has "**": ${x.textHasDoubleStar}\nfirst td border: ${x.firstTableBorder}; code font: ${x.codeFont}\nfirst blockquote: ${J(x.firstBlockquote)}`);
    }
    if (x.textPre) console.log(`pre font: ${x.preFont}; pre child elements: ${x.preChildElements}; pre vs disk: ${J(x.preVsDisk)}\npre first 200: ${J(x.preTextFirst200)}`);
  } else console.log(J(x));
}
