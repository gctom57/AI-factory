// usage: node 04-table.mjs <api json> [ids comma-separated]  -> Markdown tables of derived values per item
import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const only = process.argv[3] ? process.argv[3].split(',') : null;
const items = j.workItems.filter((w) => !only || only.includes(w.id));
console.log(`readAt: ${j.readAt}; items in payload: ${j.workItems.length} (${j.workItems.map((w) => w.id).join(', ')})\n`);
console.log('| id | stage | station | stationLabel | actor | nextStep | wait | shipped | history count |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const w of items) console.log(`| ${w.id} | ${w.stage} | ${w.station} | ${w.stationLabel} | ${w.actor} | ${JSON.stringify(w.nextStep)} | ${JSON.stringify(w.wait)} | ${JSON.stringify(w.shipped)} | ${(w.history || []).length} |`);
console.log('\n| id | gate | status | statusText | decisions (label outcome date round) |');
console.log('|---|---|---|---|---|');
for (const w of items) for (const g of w.gates) console.log(`| ${w.id} | ${g.id} | ${g.status} | ${JSON.stringify(g.statusText)} | ${g.decisions.map((d) => `${d.label} ${d.outcome} ${d.date} r=${d.round}`).join('; ')} |`);
console.log('\n| id | nextActor (full) |');
console.log('|---|---|');
for (const w of items) console.log(`| ${w.id} | ${JSON.stringify(w.nextActor)} |`);
