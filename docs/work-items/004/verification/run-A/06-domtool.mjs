// Throwaway regex-based helpers for reading dumped DOM files (no DOM library).
// usage: node domtool.mjs <command> <file> [arg]
import { readFileSync } from 'node:fs';

const [, , cmd, file, arg] = process.argv;
const html = readFileSync(file, 'utf8');
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

export function decode(s) {
  return s
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}
// Return the outer HTML of the element whose start tag begins at index i.
function outerAt(src, i) {
  const m = /^<([a-zA-Z0-9-]+)/.exec(src.slice(i));
  const name = m[1].toLowerCase();
  const startEnd = src.indexOf('>', i) + 1;
  if (VOID.has(name)) return src.slice(i, startEnd);
  const re = new RegExp(`<(/?)${name}(?=[\\s>/])[^>]*>`, 'gi');
  re.lastIndex = startEnd;
  let depth = 1, mm;
  while ((mm = re.exec(src))) {
    depth += mm[1] ? -1 : 1;
    if (depth === 0) return src.slice(i, re.lastIndex);
  }
  return src.slice(i);
}
const text = (s) => decode(s.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ''));
const norm = (s) => s.replace(/\s+/g, ' ').trim();
function startsMatching(src, re) {
  const out = []; let m;
  const g = new RegExp(re.source, 'gi');
  while ((m = g.exec(src))) out.push(m.index);
  return out;
}
function article(src) {
  const i = src.search(/<article[^>]*markdown-body/i);
  if (i >= 0) return outerAt(src, i);
  const j = src.search(/<article/i);
  return j >= 0 ? outerAt(src, j) : '';
}

switch (cmd) {
  case 'hrefs': { // every href attribute value, in document order with counts
    const all = [...html.matchAll(/\shref="([^"]*)"/g)].map((m) => decode(m[1]));
    const counts = new Map();
    for (const h of all) counts.set(h, (counts.get(h) || 0) + 1);
    console.log(`total href attributes: ${all.length}; distinct: ${counts.size}`);
    for (const [h, c] of counts) console.log(`${String(c).padStart(3)}  ${h}`);
    break;
  }
  case 'tones': { // elements with data-tone, their tag, tone and normalised text
    for (const i of startsMatching(html, /<[a-zA-Z0-9-]+[^>]*\sdata-tone="/)) {
      const o = outerAt(html, i);
      const tag = /^<([a-zA-Z0-9-]+)/.exec(o)[1];
      const tone = /data-tone="([^"]*)"/.exec(o)[1];
      console.log(`<${tag}> data-tone="${tone}"  text: ${JSON.stringify(norm(text(o)))}`);
    }
    break;
  }
  case 'article-counts': {
    const a = article(html);
    console.log(`article found: ${a.length > 0}; article opening tag: ${a.slice(0, a.indexOf('>') + 1)}`);
    for (const t of ['table', 'h1', 'h2', 'h3', 'code', 'pre', 'blockquote', 'thead', 'th']) {
      const n = (a.match(new RegExp(`<${t}(?=[\\s>])`, 'gi')) || []).length;
      console.log(`<${t} inside article: ${n}`);
    }
    const t = text(a);
    console.log(`article text contains "|---|": ${t.includes('|---|')}`);
    console.log(`article text contains "**": ${t.includes('**')}`);
    console.log(`article raw HTML contains "|---|": ${a.includes('|---|')}; contains "**": ${a.includes('**')}`);
    break;
  }
  case 'headings': {
    const a = article(html) || html;
    for (const i of startsMatching(a, /<h[1-6](?=[\s>])/)) {
      const o = outerAt(a, i);
      console.log(`${o.slice(0, o.indexOf('>') + 1)}  text: ${JSON.stringify(norm(text(o)))}`);
    }
    break;
  }
  case 'article-hrefs': {
    const a = article(html);
    for (const i of startsMatching(a, /<a(?=[\s>])/)) {
      const o = outerAt(a, i);
      console.log(`${o.slice(0, o.indexOf('>') + 1)}  text: ${JSON.stringify(norm(text(o)))}`);
    }
    break;
  }
  case 'article-text': {
    console.log(text(article(html)).replace(/\n{3,}/g, '\n\n').trim());
    break;
  }
  case 'element': { // outer HTML of every element whose start tag matches regex arg
    for (const i of startsMatching(html, new RegExp(arg))) console.log(outerAt(html, i).replace(/<style[\s\S]*?<\/style>/gi, '') + '\n---');
    break;
  }
  case 'element-in-article': {
    const a = article(html);
    for (const i of startsMatching(a, new RegExp(arg))) console.log(outerAt(a, i) + '\n---');
    break;
  }
  case 'count-in-article': {
    const a = article(html);
    console.log(`${arg} inside article: ${(a.match(new RegExp(arg, 'gi')) || []).length}`);
    break;
  }
  case 'pre-vs-file': { // arg = path of the file on disk
    const i = html.search(/<pre(?=[\s>])/i);
    const o = outerAt(html, i);
    console.log(`pre opening tag: ${o.slice(0, o.indexOf('>') + 1)}`);
    const inner = o.slice(o.indexOf('>') + 1, o.lastIndexOf('</pre>'));
    console.log(`pre contains child tags: ${/<[a-z]/i.test(inner)}`);
    const domText = decode(inner.replace(/<[^>]+>/g, ''));
    const disk = readFileSync(arg, 'utf8');
    const lf = (s) => s.replace(/\r\n/g, '\n');
    console.log(`disk bytes: ${Buffer.byteLength(disk)}; disk has CRLF: ${disk.includes('\r\n')}; pre text length: ${domText.length}`);
    console.log(`pre text === disk text (after CRLF->LF on both): ${lf(domText) === lf(disk)}`);
    console.log(`pre text === disk text with trailing newline trimmed on both: ${lf(domText).replace(/\n$/, '') === lf(disk).replace(/\n$/, '')}`);
    // Chrome writes --dump-dom to stdout in text mode on Windows, so every "\n" in the DOM becomes "\r\n"
    // in the dump file, and a "\r\n" inside the DOM becomes "\r\r\n". Normalise any run of CRs before LF.
    const crlf = (s) => s.replace(/\r+\n/g, '\n');
    console.log(`pre text === disk text (after /\\r+\\n/ -> \\n on both): ${crlf(domText) === crlf(disk)}`);
    console.log(`lengths after that normalisation: pre ${crlf(domText).length}, disk ${crlf(disk).length}`);
    if (crlf(domText) !== crlf(disk)) {
      const a = crlf(domText), b = crlf(disk);
      let k = 0; while (k < a.length && a[k] === b[k]) k++;
      console.log(`first difference (normalised) at index ${k}: dom=${JSON.stringify(a.slice(k, k + 60))} disk=${JSON.stringify(b.slice(k, k + 60))}`);
    }
    if (lf(domText) !== lf(disk)) {
      const a = lf(domText), b = lf(disk);
      let k = 0; while (k < a.length && a[k] === b[k]) k++;
      console.log(`first difference at index ${k}: dom=${JSON.stringify(a.slice(k, k + 60))} disk=${JSON.stringify(b.slice(k, k + 60))}`);
    }
    break;
  }
  default:
    console.error('unknown command');
    process.exit(2);
}
