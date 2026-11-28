// Throwaway CDP helper used by this run's step scripts (outside the clone).
// Launches its own headless Chrome with a throwaway profile under <work>/chrome-prof/, records its PID,
// and closes it with Browser.close (taskkill /T on that PID only if it is still alive afterwards).
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

export const CHROME = 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';
export const WORK = 'C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const handlers = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    } else if (msg.method) for (const h of handlers) h(msg);
  };
  const ready = new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  return {
    ready,
    send: (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); }),
    on: (h) => handlers.push(h),
  };
}

export async function launch({ width = 1366, height = 900 } = {}) {
  mkdirSync(path.join(WORK, 'chrome-prof'), { recursive: true });
  const profile = mkdtempSync(path.join(WORK, 'chrome-prof', 'cdp-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', `--window-size=${width},${height}`, 'about:blank'], { stdio: 'ignore' });
  console.log(`chrome PID started by this script: ${chrome.pid}; profile: ${profile}`);
  let port;
  for (let i = 0; i < 150 && !port; i++) {
    const f = path.join(profile, 'DevToolsActivePort');
    if (existsSync(f)) port = readFileSync(f, 'utf8').split(/\r?\n/)[0];
    else await sleep(100);
  }
  if (!port) throw new Error('no DevToolsActivePort');
  const version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
  console.log(`browser: ${version.Browser}`);
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = list.find((t) => t.type === 'page');
  const c = connect(pageTarget.webSocketDebuggerUrl);
  await c.ready;
  const events = [];
  const requests = [];
  c.on((m) => {
    if (m.method === 'Page.javascriptDialogOpening') { events.push(`DIALOG ${m.params.type}: ${m.params.message}`); c.send('Page.handleJavaScriptDialog', { accept: false }); }
    if (m.method === 'Runtime.consoleAPICalled') events.push(`CONSOLE ${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
    if (m.method === 'Runtime.exceptionThrown') events.push(`EXCEPTION: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
    if (m.method === 'Log.entryAdded') events.push(`LOG ${m.params.entry.level} ${m.params.entry.source}: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
    if (m.method === 'Network.requestWillBeSent') { requests.push(m.params.request.url); events.push(`REQUEST ${m.params.request.method} ${m.params.request.url}`); }
  });
  await c.send('Page.enable');
  await c.send('Runtime.enable');
  await c.send('Log.enable');
  await c.send('Network.enable');
  await c.send('Network.setCacheDisabled', { cacheDisabled: true });

  const evaluate = async (expr, awaitPromise = false) => {
    const r = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise });
    if (r.exceptionDetails) throw new Error('evaluate failed: ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text));
    return r.result.value;
  };
  const waitReady = async () => {
    for (let i = 0; i < 150; i++) {
      await sleep(100);
      const ok = await evaluate(`document.readyState === 'complete' && !!document.querySelector('app-root [data-ready]')`).catch(() => false);
      if (ok) break;
    }
    await sleep(700);
  };
  const load = async (url) => {
    await c.send('Page.navigate', { url });
    await waitReady();
  };
  const setViewport = async (width, height) => {
    await c.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  };
  const setDark = async (dark) => {
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  };
  const screenshot = async (opts = {}) => Buffer.from((await c.send('Page.captureScreenshot', { format: 'png', ...opts })).data, 'base64');
  const close = async () => {
    const b = connect(version.webSocketDebuggerUrl);
    await b.ready;
    try { await Promise.race([b.send('Browser.close'), sleep(3000)]); } catch {}
    await sleep(1500);
    const alive = spawnSync('tasklist', ['/FI', `PID eq ${chrome.pid}`], { encoding: 'latin1' }).stdout.includes(String(chrome.pid));
    console.log(`chrome PID ${chrome.pid} still running after Browser.close: ${alive}`);
    if (alive) { spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F']); console.log(`taskkill /PID ${chrome.pid} /T /F issued`); }
  };
  return { c, send: c.send, evaluate, load, waitReady, setViewport, setDark, screenshot, close, events, requests, pid: chrome.pid };
}
