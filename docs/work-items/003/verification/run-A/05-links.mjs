import fs from 'node:fs';
const [,, apiPath, docsRoot, outPath] = process.argv;
const api = JSON.parse(fs.readFileSync(apiPath, 'utf8'));
const hrefs = [];
const add = (h, src) => { if (typeof h === 'string' && h.startsWith('/files/')) hrefs.push({ h, src }); };
for (const w of api.workItems) {
  add(w.statusHref, `${w.id} statusHref`);
  for (const g of w.gates ?? []) {
    add(g.summary?.href, `${w.id} gate ${g.id} summary`);
    (g.decisions ?? []).forEach((d, i) => add(d.href, `${w.id} gate ${g.id} decisions[${i}]`));
  }
  add(w.evidence?.summary?.href, `${w.id} evidence.summary`);
  (w.evidence?.rows ?? []).forEach((r, i) => (r.evidence ?? []).forEach((s, j) => add(s.href, `${w.id} evidence.rows[${i}].evidence[${j}]`)));
}
const lines = [`Command: node 05-links.mjs 04-api.json <R>/docs/work-items 05-links.txt (server http://127.0.0.1:8765)`, ''];
lines.push('href | source | status | content-type | byte-identical to disk');
let ok = 0, non200 = 0, mismatch = 0, unique = new Set();
for (const { h, src } of hrefs) {
  unique.add(h);
  const rel = h.slice('/files/'.length).split('/').map(decodeURIComponent).join('/');
  const disk = `${docsRoot}/${rel}`;
  let status = 'ERR', ct = '', same = 'n/a';
  try {
    const res = await fetch(`http://127.0.0.1:8765${h}`);
    status = res.status; ct = res.headers.get('content-type') ?? '';
    const body = Buffer.from(await res.arrayBuffer());
    if (fs.existsSync(disk)) same = Buffer.compare(body, fs.readFileSync(disk)) === 0 ? 'yes' : 'NO';
    else same = 'disk file missing';
  } catch (e) { status = 'ERR ' + e.message; }
  if (status === 200) ok++; else non200++;
  if (same !== 'yes') mismatch++;
  lines.push(`${h} | ${src} | ${status} | ${ct} | ${same}`);
}
lines.push('', `Total hrefs collected: ${hrefs.length}`, `Unique hrefs: ${unique.size}`, `HTTP 200: ${ok}`, `Non-200: ${non200}`, `Not byte-identical (incl. missing): ${mismatch}`);
fs.writeFileSync(outPath, lines.join('\n') + '\n');
console.log(lines.slice(-6).join('\n'));
