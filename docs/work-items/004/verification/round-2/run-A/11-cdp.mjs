// Step 11: own CDP interaction script. Real mouse clicks (Input.dispatchMouseEvent at the element's centre)
// and real Tab key presses (Input.dispatchKeyEvent). Prints a transcript; network requests are summarised at the end.
// usage: node 11-cdp.mjs <base>
import { writeFileSync } from 'node:fs';
import { launch, sleep } from './cdplib.mjs';
const base = process.argv[2];
const b = await launch();
const J = (x) => JSON.stringify(x);
const log = (...a) => console.log(...a);

async function click(selector, label) {
  const r = await b.evaluate(`(() => { const e = document.querySelector(${J(selector)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: e.textContent.replace(/\\s+/g, ' ').trim() }; })()`);
  if (!r) { log(`  CLICK ${label}: selector ${selector} not found`); return false; }
  await sleep(150);
  const r2 = await b.evaluate(`(() => { const e = document.querySelector(${J(selector)}); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x: r2.x, y: r2.y, button: 'left', clickCount: 1 });
  await sleep(900);
  log(`  CLICK ${label} (${selector}, text ${J(r.text)}) at (${Math.round(r2.x)}, ${Math.round(r2.y)})`);
  return true;
}
const state = () => b.evaluate(`(() => ({ url: location.pathname + location.search + location.hash,
  rows: [...document.querySelectorAll('tbody tr[data-id]')].map((r) => r.dataset.id),
  pressedStations: [...document.querySelectorAll('.sf-station[aria-pressed="true"]')].map((s) => s.dataset.station),
  shippedPressed: document.querySelector('.sf-station[data-station="shipped"]')?.getAttribute('aria-pressed'),
  who: [...document.querySelectorAll('.sf-seg-btn')].map((s) => s.textContent.replace(/\\s+/g, ' ').trim() + '=' + s.getAttribute('aria-pressed')),
  clear: !!document.querySelector('.sf-clear'), message: document.querySelector('#no-rows')?.textContent.trim() ?? null }))()`);

try {
  // ---------------- A. 390 px
  log('\n## A. 390 px wide (viewport 390x844)');
  await b.setViewport(390, 844);
  for (const p of ['/', '/work-items/002', '/view/002/status.md']) {
    await b.load(base + p);
    const m = await b.evaluate(`(() => { const d = document.documentElement;
      const r = { innerWidth, docScrollWidth: d.scrollWidth, docClientWidth: d.clientWidth, bodyScrollWidth: document.body.scrollWidth };
      const rows = [...document.querySelectorAll('tbody tr')];
      if (rows.length) r.rowDisplays = [...new Set(rows.map((x) => getComputedStyle(x).display))];
      const st = [...document.querySelectorAll('.sf-station')];
      if (st.length) {
        r.stationRowTops = [...new Set(st.map((s) => Math.round(s.getBoundingClientRect().top)))];
        r.distinctStationRows = r.stationRowTops.length;
        r.stationLabelsOverflowing = st.map((s) => s.querySelector('.sf-station-label')).filter((l) => l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().right > l.parentElement.getBoundingClientRect().right + 0.5).map((l) => ({ text: l.textContent, scrollWidth: l.scrollWidth, clientWidth: l.clientWidth, overflowX: getComputedStyle(l).overflowX, textOverflow: getComputedStyle(l).textOverflow, whiteSpace: getComputedStyle(l).whiteSpace }));
      }
      r.elementsPastViewport = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > d.clientWidth + 1).slice(0, 10).map((e) => e.tagName.toLowerCase() + '.' + (typeof e.className === 'string' ? e.className : '') + ' right=' + Math.round(e.getBoundingClientRect().right));
      const scrollers = [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e); return (c.overflowX === 'auto' || c.overflowX === 'scroll') && e.scrollWidth > e.clientWidth + 1; });
      r.innerHorizontalScrollers = scrollers.slice(0, 10).map((e) => e.tagName.toLowerCase() + '.' + e.className + ' sw=' + e.scrollWidth + ' cw=' + e.clientWidth);
      return r; })()`);
    log(`${p}: ${J(m)}`);
    writeFileSync(`11-narrow-${p === '/' ? 'overview' : p.slice(1).replace(/[^a-z0-9]+/gi, '-')}.png`, await b.screenshot());
  }

  // ---------------- B. 1366 px interactions
  log('\n## B. 1366 px wide (viewport 1366x900)');
  await b.setViewport(1366, 900);
  log('\n### B1. click Shipped, click it again');
  await b.load(base + '/'); log(`  start: ${J(await state())}`);
  await click('.sf-station[data-station="shipped"]', 'Shipped station'); log(`  after 1st click: ${J(await state())}`);
  await click('.sf-station[data-station="shipped"]', 'Shipped station'); log(`  after 2nd click: ${J(await state())}`);

  log('\n### B2. click Shipped, then Waiting on you, then Clear filters');
  await click('.sf-station[data-station="shipped"]', 'Shipped station'); log(`  after Shipped: ${J(await state())}`);
  await click('.sf-seg-btn[data-who="you"]', 'Waiting on you'); log(`  after Waiting on you: ${J(await state())}`);
  await click('.sf-clear', 'Clear filters'); log(`  after Clear filters: ${J(await state())}`);

  log('\n### B3. load /?stage=shipped, then reload');
  await b.load(base + '/?stage=shipped'); log(`  loaded: ${J(await state())}`);
  await b.send('Page.reload', {}); await b.waitReady(); log(`  after Page.reload: ${J(await state())}`);

  log('\n### B4. / -> click Shipped -> click Shipped -> history.back()');
  await b.load(base + '/'); log(`  start: ${J(await state())}`);
  await click('.sf-station[data-station="shipped"]', 'Shipped station'); log(`  after 1st click: ${J(await state())}`);
  await click('.sf-station[data-station="shipped"]', 'Shipped station'); log(`  after 2nd click: ${J(await state())}`);
  await b.evaluate('history.back()'); await sleep(1200); log(`  after history.back(): ${J(await state())}`);
  await b.evaluate('history.forward()'); await sleep(1200); log(`  after history.forward() (added): ${J(await state())}`);

  log('\n### B5. click 002 Verification gate link on the overview');
  await b.load(base + '/');
  await click('tr[data-id="002"] td[data-gate="verification"] a', '002 Verification status');
  await sleep(800);
  log('  ' + J(await b.evaluate(`(() => { const c = document.getElementById('verification'); const cs = c ? getComputedStyle(c) : null;
    return { url: location.pathname + location.hash, cardTop: c ? c.getBoundingClientRect().top : null, scrollY, maxScroll: document.documentElement.scrollHeight - innerHeight,
      isTarget: c ? c.classList.contains('is-target') : null, outline: cs ? [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.outlineOffset].join(' ') : null, boxShadow: cs?.boxShadow ?? null,
      borderColor: cs?.borderTopColor ?? null, otherCardsWithIsTarget: [...document.querySelectorAll('.is-target')].map((e) => e.id) }; })()`)));
  writeFileSync('11-verification-card.png', await b.screenshot());

  log('\n### B6. /view/001/idea.md#triage (direct load) and via the link on /work-items/001');
  const triage = `(() => { const h = document.getElementById('triage'); return { url: location.pathname + location.hash, found: !!h, headingTop: h ? h.getBoundingClientRect().top : null, text: h?.textContent ?? null, scrollY, maxScroll: document.documentElement.scrollHeight - innerHeight }; })()`;
  await b.load(base + '/view/001/idea.md#triage'); await sleep(800);
  log(`  direct load: ${J(await b.evaluate(triage))}`);
  writeFileSync('11-triage.png', await b.screenshot());
  await b.load(base + '/work-items/001');
  await click('a[href="/view/001/idea.md#triage"]', 'idea.md#triage link on /work-items/001'); await sleep(800);
  log(`  via link: ${J(await b.evaluate(triage))}`);

  log('\n### B7. Tab order and focus outline');
  for (const p of ['/', '/work-items/002']) {
    await b.load(base + p);
    await b.evaluate('window.scrollTo(0,0); document.activeElement && document.activeElement.blur && document.activeElement.blur()');
    const focusables = await b.evaluate(`[...document.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])')].filter((e) => e.getClientRects().length > 0).length`);
    log(`\n${p}: visible a[href]/button/[tabindex] elements: ${focusables}`);
    const seen = [];
    let first = null;
    for (let i = 1; i <= 200; i++) {
      await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      await sleep(60);
      const f = await b.evaluate(`(() => { const e = document.activeElement; if (!e || e === document.body) return { tag: 'BODY' };
        const cs = getComputedStyle(e); const path = []; let x = e; while (x && x !== document.body && path.length < 3) { path.unshift(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + (typeof x.className === 'string' && x.className ? '.' + x.className.trim().split(/\\s+/).join('.') : '')); x = x.parentElement; }
        return { tag: e.tagName, text: e.textContent.replace(/\\s+/g, ' ').trim().slice(0, 50), href: e.getAttribute('href'), pressed: e.getAttribute('aria-pressed'), path: path.join(' > '),
          outline: [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.outlineOffset].join(' '), boxShadow: cs.boxShadow, focusVisible: e.matches(':focus-visible') }; })()`);
      const key = f.tag + '|' + f.path + '|' + f.href + '|' + f.text;
      if (first === key || (f.tag === 'BODY' && i > 1)) { log(`  ${i}. ${f.tag === 'BODY' ? 'focus left the document / returned to BODY' : 'back to the first focused element'}; stop`); break; }
      if (!first) first = key;
      seen.push(f);
      log(`  ${i}. <${f.tag}> ${J(f.text)} href=${f.href} pressed=${f.pressed} :focus-visible=${f.focusVisible} outline=${J(f.outline)} box-shadow=${J(f.boxShadow)} [${f.path}]`);
    }
    log(`  focused elements recorded: ${seen.length}; with outline style "none": ${seen.filter((s) => s.outline.startsWith('none')).length}`);
  }

  log('\n### B8. colours in light and emulated dark mode');
  for (const dark of [false, true]) {
    await b.setDark(dark);
    await b.load(base + '/');
    log(`  ${dark ? 'dark' : 'light'}: ` + J(await b.evaluate(`(() => { const cs = (e) => getComputedStyle(e);
      const dot = (sel) => { const e = document.querySelector(sel); if (!e) return null; const c = cs(e), bf = getComputedStyle(e, '::before'), af = getComputedStyle(e, '::after');
        return { w: c.width, h: c.height, bg: c.backgroundColor, bgImage: c.backgroundImage.slice(0, 120), border: c.borderTopWidth + ' ' + c.borderTopStyle + ' ' + c.borderTopColor, color: c.color, radius: c.borderTopLeftRadius, before: bf.content + ' ' + bf.backgroundColor + ' ' + bf.borderTopStyle, after: af.content + ' ' + af.backgroundColor + ' ' + af.borderTopStyle, maskImage: (c.maskImage || c.webkitMaskImage || '').slice(0, 80) }; };
      const out = { prefersDark: matchMedia('(prefers-color-scheme: dark)').matches, bodyBg: cs(document.body).backgroundColor, bodyColor: cs(document.body).color };
      for (const s of ['passed', 'failed', 'in-progress', 'not-recorded', 'not-started']) out['legendDot_' + s] = dot('.sf-legend .sf-dot-' + s);
      const you = document.querySelector('.sf-who-you'); out.youBadge = you ? { bg: cs(you).backgroundColor, color: cs(you).color, border: cs(you).borderTopWidth + ' ' + cs(you).borderTopStyle + ' ' + cs(you).borderTopColor } : null;
      const pr = document.querySelector('.sf-seg-btn[aria-pressed="true"]'), un = document.querySelector('.sf-seg-btn[aria-pressed="false"]');
      out.segPressed = pr ? { bg: cs(pr).backgroundColor, color: cs(pr).color, weight: cs(pr).fontWeight } : null; out.segUnpressed = un ? { bg: cs(un).backgroundColor, color: cs(un).color, weight: cs(un).fontWeight } : null;
      const failed = document.querySelector('.sf-table .sf-st-failed'); out.failedPill = failed ? { bg: cs(failed).backgroundColor, color: cs(failed).color } : null;
      return out; })()`)));
  }
  await b.setDark(false);

  log('\n### C. network requests seen by this browser during steps A and B');
  const hosts = {}; const fonts = [];
  for (const u of b.requests) { let h; try { h = new URL(u).host; } catch { h = u.slice(0, 30); } hosts[h] = (hosts[h] || 0) + 1; if (/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(u) || /fonts\.(googleapis|gstatic)/.test(u)) fonts.push(u); }
  log(`  total requests: ${b.requests.length}; by host: ${J(hosts)}; font requests: ${J(fonts)}`);
  log('  distinct URLs:'); for (const u of [...new Set(b.requests)]) log('    ' + u);
  const other = b.events.filter((e) => /^(DIALOG|CONSOLE|EXCEPTION|LOG)/.test(e));
  log(`  console/dialog/exception/log events during the whole run: ${other.length ? J(other) : 'none'}`);
} finally { await b.close(); }
