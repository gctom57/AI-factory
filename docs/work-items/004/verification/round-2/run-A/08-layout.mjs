// Step 8: measure the long-next-step row (data-id=916) on the overview at several widths.
// usage: node 08-layout.mjs <url> <rowId> <width>...
import { writeFileSync } from 'node:fs';
import { launch } from './cdplib.mjs';
const [, , url, rowId, ...widths] = process.argv;
const b = await launch();
try {
  for (const w of widths.map(Number)) {
    await b.setViewport(w, 1200);
    await b.load(url);
    const x = await b.evaluate(`(() => {
      const tr = document.querySelector('tr[data-id="${rowId}"]');
      if (!tr) return { error: 'row not found' };
      const cell = tr.querySelector('.sf-c-next');
      const inner = cell.querySelector('.sf-next');
      const codes = [...cell.querySelectorAll('code')];
      const cs = (e) => getComputedStyle(e);
      const r = (e) => { const b = e.getBoundingClientRect(); return { left: Math.round(b.left * 10) / 10, right: Math.round(b.right * 10) / 10, width: Math.round(b.width * 10) / 10, height: Math.round(b.height * 10) / 10 }; };
      const ellipsis = [cell, ...cell.querySelectorAll('*')].filter((e) => cs(e).textOverflow === 'ellipsis').map((e) => e.tagName.toLowerCase() + '.' + e.className);
      const clipped = [cell, ...cell.querySelectorAll('*')].filter((e) => e.scrollWidth > e.clientWidth + 1 && cs(e).overflowX !== 'visible').map((e) => e.tagName.toLowerCase() + '.' + e.className + ' sw=' + e.scrollWidth + ' cw=' + e.clientWidth + ' ox=' + cs(e).overflowX);
      const d = document.documentElement;
      return {
        innerWidth, docScrollWidth: d.scrollWidth, docClientWidth: d.clientWidth,
        rowDisplay: cs(tr).display, cellDisplay: cs(cell).display,
        cellText: cell.textContent.replace(/\\s+/g, ' ').trim(),
        cellTextHasEllipsisChar: cell.textContent.includes('…'),
        cell: { scrollWidth: cell.scrollWidth, clientWidth: cell.clientWidth, scrollHeight: cell.scrollHeight, clientHeight: cell.clientHeight, rect: r(cell), overflowX: cs(cell).overflowX, whiteSpace: cs(cell).whiteSpace, textOverflow: cs(cell).textOverflow },
        innerSpan: inner ? { scrollWidth: inner.scrollWidth, clientWidth: inner.clientWidth, rect: r(inner), overflowX: cs(inner).overflowX, textOverflow: cs(inner).textOverflow, whiteSpace: cs(inner).whiteSpace } : null,
        codes: codes.map((c) => ({ text: c.textContent, rect: r(c), lineBoxes: c.getClientRects().length, whiteSpace: cs(c).whiteSpace, overflowWrap: cs(c).overflowWrap, wordBreak: cs(c).wordBreak, textOverflow: cs(c).textOverflow, overflowX: cs(c).overflowX, extendsPastCell: c.getBoundingClientRect().right > cell.getBoundingClientRect().right + 0.5 })),
        elementsWithTextOverflowEllipsis: ellipsis, elementsScrollClipped: clipped,
      };
    })()`);
    console.log(`\n== width ${w}px (viewport ${w}x1200): ${url} row ${rowId}`);
    console.log(JSON.stringify(x, null, 2));
    const shot = await b.screenshot({ captureBeyondViewport: false });
    writeFileSync(`08-long-row-${w}.png`, shot);
    console.log(`viewport screenshot: 08-long-row-${w}.png`);
    // a screenshot clipped to the row
    const rect = await b.evaluate(`(() => { const e = document.querySelector('tr[data-id="${rowId}"]'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; })()`);
    writeFileSync(`08-long-row-${w}-row.png`, await b.screenshot({ clip: { ...rect, scale: 1 }, captureBeyondViewport: true }));
    console.log(`row screenshot: 08-long-row-${w}-row.png (clip ${JSON.stringify(rect)})`);
  }
} finally { await b.close(); }
