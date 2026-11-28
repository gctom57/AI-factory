// Throwaway CDP driver (outside the clone). Launches its own headless Chrome with a throwaway profile,
// prints its PID, and closes it with Browser.close (taskkill /T on that PID only if close fails).
// usage:
//   node cdp.mjs events <outDir> <url>...    console/dialog/exception events + article img/script counts
//   node cdp.mjs narrow <outDir> <url>...    390x844 metrics + screenshot per URL
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const CHROME = 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
const [, , mode, outDir, ...urls] = process.argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'chrome-prof', 'cdp-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--window-size=1366,900', 'about:blank'], { stdio: 'ignore' });
console.log(`chrome PID started by this script: ${chrome.pid}; profile: ${profile}`);

let port;
for (let i = 0; i < 100 && !port; i++) {
  const f = path.join(profile, 'DevToolsActivePort');
  if (existsSync(f)) port = readFileSync(f, 'utf8').split(/\r?\n/)[0];
  else await sleep(100);
}
if (!port) { console.log('no DevToolsActivePort'); process.exit(3); }
const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
console.log(`browser: ${version.Browser}`);
const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = list.find((t) => t.type === 'page');

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0; const pending = new Map(); const handlers = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
    else if (msg.method) for (const h of handlers) h(msg);
  };
  const ready = new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  return {
    ready, ws,
    send: (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); }),
    on: (h) => handlers.push(h),
  };
}
const c = connect(page.webSocketDebuggerUrl);
await c.ready;
const events = [];
c.on((m) => {
  if (m.method === 'Page.javascriptDialogOpening') { events.push(`DIALOG ${m.params.type}: ${m.params.message}`); c.send('Page.handleJavaScriptDialog', { accept: false }); }
  if (m.method === 'Runtime.consoleAPICalled') events.push(`CONSOLE ${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  if (m.method === 'Runtime.exceptionThrown') events.push(`EXCEPTION: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
  if (m.method === 'Log.entryAdded') events.push(`LOG ${m.params.entry.level} ${m.params.entry.source}: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  if (m.method === 'Network.requestWillBeSent') events.push(`REQUEST ${m.params.request.method} ${m.params.request.url}`);
});
await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Log.enable'); await c.send('Network.enable');
const evaluate = async (expr) => (await c.send('Runtime.evaluate', { expression: expr, returnByValue: true })).result.value;

async function load(url) {
  await c.send('Page.navigate', { url });
  for (let i = 0; i < 100; i++) {
    await sleep(100);
    const ok = await evaluate(`document.readyState === 'complete' && !!document.querySelector('app-root main, app-root .page, app-root article, app-root table')`).catch(() => false);
    if (ok) break;
  }
  await sleep(1500);
}

if (mode === 'narrow') {
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
  console.log('Emulation.setDeviceMetricsOverride {width:390,height:844,deviceScaleFactor:1,mobile:false}');
}
for (const url of urls) {
  events.length = 0;
  await load(url);
  console.log(`\n== ${url}`);
  if (mode === 'events') {
    console.log(JSON.stringify(await evaluate(`(() => { const a = document.querySelector('article'); return {
      title: document.title,
      articleImg: a ? a.querySelectorAll('img').length : null, articleScript: a ? a.querySelectorAll('script').length : null,
      pageImg: document.querySelectorAll('img').length, pageScript: document.querySelectorAll('script').length,
      articleText: a ? a.innerText : null }; })()`), null, 2));
  } else {
    const m = await evaluate(`(() => { const d = document.documentElement; const f = document.querySelector('.table-frame');
      const r = { innerWidth: innerWidth, docScrollWidth: d.scrollWidth, docClientWidth: d.clientWidth, bodyScrollWidth: document.body.scrollWidth };
      if (f) { r.tableFrame = { scrollWidth: f.scrollWidth, clientWidth: f.clientWidth, overflowX: getComputedStyle(f).overflowX }; } else { r.tableFrame = null; }
      const wide = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > d.clientWidth + 1 && !e.closest('.table-frame')).slice(0, 10).map(e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ').join('.') : '') + ' right=' + Math.round(e.getBoundingClientRect().right));
      r.elementsExtendingPastViewportOutsideTableFrame = wide;
      return r; })()`);
    console.log(JSON.stringify(m, null, 2));
    if (process.env.EXTRA_EXPR) console.log('EXTRA_EXPR result:', JSON.stringify(await evaluate(process.env.EXTRA_EXPR), null, 2));
    const shot = await c.send('Page.captureScreenshot', { format: 'png' });
    const name = path.join(outDir, `11-narrow-${url.replace(/^https?:\/\/[^/]+\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'overview'}.png`);
    writeFileSync(name, Buffer.from(shot.data, 'base64'));
    console.log(`screenshot: ${name}`);
  }
  console.log('events:'); for (const e of events) console.log(`  ${e}`);
}

const b = connect(version.webSocketDebuggerUrl);
await b.ready;
try { await Promise.race([b.send('Browser.close'), sleep(3000)]); } catch {}
await sleep(1500);
const alive = spawnSync('tasklist', ['/FI', `PID eq ${chrome.pid}`], { encoding: 'latin1' }).stdout.includes(String(chrome.pid));
console.log(`\nchrome PID ${chrome.pid} still running after Browser.close: ${alive}`);
if (alive) { spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F']); console.log(`taskkill /PID ${chrome.pid} /T /F issued`); }
process.exit(0);
