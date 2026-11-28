// Browser acceptance check for work item 004: drives headless Chrome over the DevTools protocol.
// Run through `npm run check:ui` (which builds first). Writes only to a temp folder; never inside the repo.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/app.ts';
import { startServer } from '../server/listen.ts';

const dashboardDir = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(dashboardDir, '..', '..');
const workItemsDir = path.join(repoRoot, 'docs', 'work-items');
const appDir = path.join(dashboardDir, 'dist', 'dashboard', 'browser');

type Scheme = 'light' | 'dark';
type Json = unknown;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- CDP client

interface CdpMessage {
  id?: number;
  method?: string;
  params?: Record<string, unknown>;
  result?: unknown;
  error?: { message: string };
  sessionId?: string;
}

class Cdp {
  private readonly ws: WebSocket;
  private nextId = 1;
  private readonly pending = new Map<
    number,
    { resolve: (v: unknown) => void; reject: (e: Error) => void }
  >();
  private readonly listeners = new Map<string, Array<(m: string, p: Record<string, unknown>) => void>>();

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.onmessage = (ev: MessageEvent) => {
      const msg = JSON.parse(String(ev.data)) as CdpMessage;
      if (msg.id !== undefined) {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message));
        else p.resolve(msg.result);
      } else if (msg.method) {
        for (const l of this.listeners.get(msg.sessionId ?? '') ?? []) l(msg.method, msg.params ?? {});
      }
    };
    ws.onclose = () => {
      for (const p of this.pending.values()) p.reject(new Error('CDP connection closed'));
      this.pending.clear();
    };
  }

  static connect(url: string): Promise<Cdp> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      const timer = setTimeout(() => reject(new Error('CDP connect timed out')), 10000);
      ws.onopen = () => {
        clearTimeout(timer);
        resolve(new Cdp(ws));
      };
      ws.onerror = () => {
        clearTimeout(timer);
        reject(new Error('CDP connect failed'));
      };
    });
  }

  send<T = Json>(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<T> {
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out`));
      }, 30000);
      this.pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v as T);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      const msg: CdpMessage = { id, method, params };
      if (sessionId) msg.sessionId = sessionId;
      this.ws.send(JSON.stringify(msg));
    });
  }

  on(sessionId: string, fn: (method: string, params: Record<string, unknown>) => void): void {
    const list = this.listeners.get(sessionId) ?? [];
    list.push(fn);
    this.listeners.set(sessionId, list);
  }

  off(sessionId: string): void {
    this.listeners.delete(sessionId);
  }

  close(): void {
    try {
      this.ws.close();
    } catch {
      // already closed
    }
  }
}

class Page {
  readonly requests: string[] = [];
  readonly dialogs: string[] = [];
  private readonly cdp: Cdp;
  private readonly sessionId: string;
  private readonly targetId: string;

  private constructor(cdp: Cdp, sessionId: string, targetId: string) {
    this.cdp = cdp;
    this.sessionId = sessionId;
    this.targetId = targetId;
  }

  static async open(cdp: Cdp, width: number, scheme: Scheme): Promise<Page> {
    const { targetId } = await cdp.send<{ targetId: string }>('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send<{ sessionId: string }>('Target.attachToTarget', {
      targetId,
      flatten: true,
    });
    const page = new Page(cdp, sessionId, targetId);
    cdp.on(sessionId, (method, params) => {
      if (method === 'Network.requestWillBeSent') {
        const req = params['request'] as { url?: string } | undefined;
        if (req?.url) page.requests.push(req.url);
      } else if (method === 'Page.javascriptDialogOpening') {
        page.dialogs.push(String(params['message'] ?? ''));
        cdp.send('Page.handleJavaScriptDialog', { accept: false }, sessionId).catch(() => undefined);
      }
    });
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Network.enable', {}, sessionId);
    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      { width, height: 900, deviceScaleFactor: 1, mobile: false },
      sessionId,
    );
    await cdp.send(
      'Emulation.setEmulatedMedia',
      { features: [{ name: 'prefers-color-scheme', value: scheme }] },
      sessionId,
    );
    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
    return page;
  }

  async eval<T = Json>(expression: string): Promise<T> {
    const r = await this.cdp.send<{
      result: { value?: T };
      exceptionDetails?: { text: string; exception?: { description?: string } };
    }>(
      'Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise: true },
      this.sessionId,
    );
    if (r.exceptionDetails) {
      throw new Error(`page script failed: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    }
    return r.result.value as T;
  }

  async waitFor(expression: string, what: string, timeoutMs = 15000): Promise<void> {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      try {
        if (await this.eval<boolean>(`!!(${expression})`)) return;
      } catch {
        // page may be mid-navigation
      }
      await sleep(100);
    }
    throw new Error(`timed out waiting for ${what}`);
  }

  /** Navigates, waits for the page's data-ready marker, then lets the post-render scroll settle. */
  async goto(url: string): Promise<void> {
    await this.cdp.send('Page.navigate', { url }, this.sessionId);
    await this.waitFor("document.querySelector('[data-ready]')", `[data-ready] on ${url}`);
    await sleep(300);
  }

  async pressTab(): Promise<void> {
    const base = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 };
    await this.cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base }, this.sessionId);
    await this.cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base }, this.sessionId);
  }

  async close(): Promise<void> {
    this.cdp.off(this.sessionId);
    try {
      await this.cdp.send('Target.closeTarget', { targetId: this.targetId });
    } catch {
      // ignore
    }
  }
}

// ---------------------------------------------------------------- results

let passed = 0;
let failed = 0;

async function check(label: string, fn: () => Promise<string[]>): Promise<void> {
  let problems: string[];
  try {
    problems = await fn();
  } catch (err) {
    problems = [`error: ${(err as Error).message}`];
  }
  if (problems.length === 0) {
    passed++;
    console.log(`PASS ${label}`);
  } else {
    failed++;
    console.log(`FAIL ${label}: ${problems.join(' | ')}`);
  }
}

// ---------------------------------------------------------------- helpers

function httpGet(url: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
        res.on('error', reject);
      })
      .on('error', reject);
  });
}

function findChrome(): string {
  const candidates = [
    process.env['CHROME_PATH'],
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const c of candidates) if (c && existsSync(c)) return c;
  throw new Error('Chrome not found; set CHROME_PATH');
}

async function waitForDevToolsPort(profileDir: string): Promise<{ port: number; browserPath: string }> {
  const file = path.join(profileDir, 'DevToolsActivePort');
  const end = Date.now() + 15000;
  while (Date.now() < end) {
    if (existsSync(file)) {
      const lines = readFileSync(file, 'utf8').split(/\r?\n/);
      const port = Number(lines[0]);
      if (port > 0 && lines[1]) return { port, browserPath: lines[1] };
    }
    await sleep(100);
  }
  throw new Error('Chrome did not publish DevToolsActivePort within 15 s');
}

function listen(options: { workItemsDir: string }): Promise<http.Server> {
  return startServer(createApp({ workItemsDir: options.workItemsDir, appDir }), 0);
}

function closeServer(server: http.Server): Promise<void> {
  return new Promise((resolve) => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
}

const normalizeText = (s: string): string => s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

// Page-side helper: scroll position test shared by AC2 and AC8.
const atTopExpr = (id: string): string => `(() => {
  const el = document.getElementById(${JSON.stringify(id)});
  if (!el) return { found: false };
  const top = el.getBoundingClientRect().top;
  const maxScroll = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  return { found: true, top, maxScroll };
})()`;

// Page-side helper: relative luminance of any CSS colour, via a canvas.
const luminanceFn = `function __lum(c) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return { l: 0.2126 * lin(d[0]) + 0.7152 * lin(d[1]) + 0.0722 * lin(d[2]), a: d[3] };
}`;

// ---------------------------------------------------------------- main

async function main(): Promise<void> {
  if (!existsSync(path.join(appDir, 'index.html'))) {
    console.error('Run npm run build first.');
    process.exitCode = 1;
    return;
  }

  const tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-ui-'));
  let realServer: http.Server | undefined;
  let fixtureServer: http.Server | undefined;
  let chrome: ChildProcess | undefined;
  let cdp: Cdp | undefined;
  const chromeExited = { done: false };

  try {
    // Fixture work items live in the temp folder, never in the repo.
    const fixtureItems = path.join(tmp, 'work-items');
    mkdirSync(path.join(fixtureItems, '900'), { recursive: true });
    for (const f of ['unsafe.md', 'links.md']) {
      copyFileSync(
        path.join(dashboardDir, 'server', 'test', 'fixtures', 'render', f),
        path.join(fixtureItems, '900', f),
      );
    }

    realServer = await listen({ workItemsDir });
    fixtureServer = await listen({ workItemsDir: fixtureItems });
    const real = `http://127.0.0.1:${(realServer.address() as AddressInfo).port}`;
    const fixture = `http://127.0.0.1:${(fixtureServer.address() as AddressInfo).port}`;

    const profile = path.join(tmp, 'profile');
    chrome = spawn(
      findChrome(),
      [
        '--headless=new',
        '--remote-debugging-port=0',
        '--remote-allow-origins=*',
        `--user-data-dir=${profile}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-component-update',
        '--disable-sync',
        'about:blank',
      ],
      { stdio: 'ignore' },
    );
    chrome.once('exit', () => {
      chromeExited.done = true;
    });
    const { port, browserPath } = await waitForDevToolsPort(profile);
    cdp = await Cdp.connect(`ws://127.0.0.1:${port}${browserPath}`);
    const browser = cdp;

    const allRealRequests: string[] = [];

    /** Opens a page, loads it, runs fn, and always closes the page. */
    async function withPage<T>(
      base: string,
      route: string,
      opts: { width?: number; scheme?: Scheme; track?: boolean },
      fn: (p: Page) => Promise<T>,
    ): Promise<T> {
      const page = await Page.open(browser, opts.width ?? 1366, opts.scheme ?? 'light');
      try {
        await page.goto(base + route);
        return await fn(page);
      } finally {
        if (opts.track !== false) allRealRequests.push(...page.requests);
        await page.close();
      }
    }

    const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const reportPath = '/view/002/verification/round-2/report.md';
    const threePages = ['/', '/work-items/002', reportPath];

    // ---- AC12 axe
    for (const scheme of ['light', 'dark'] as const) {
      for (const route of threePages) {
        await check(`AC12 axe WCAG 2.2 AA ${route} (${scheme})`, () =>
          withPage(real, route, { scheme }, async (p) => {
            await p.eval(axeSource);
            const violations = await p.eval<Array<{ id: string; impact: string; nodes: string[] }>>(
              `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] } })
                 .then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 5).map(n => n.target.join(' ')) })))`,
            );
            return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.join('; ')}`);
          }),
        );
      }
    }

    // ---- AC12 focus
    for (const route of threePages) {
      await check(`AC12 Tab reaches every link with a visible outline ${route}`, () =>
        withPage(real, route, {}, async (p) => {
          const count = await p.eval<number>(`(() => {
            let n = 0;
            for (const a of document.querySelectorAll('a[href]')) {
              if (a.getClientRects().length > 0) { a.setAttribute('data-check-idx', String(n)); n++; }
            }
            return n;
          })()`);
          const reached = new Map<number, { text: string; outline: boolean }>();
          for (let i = 0; i < count + 30 && reached.size < count; i++) {
            await p.pressTab();
            const info = await p.eval<{ idx: number; text: string; style: string; width: string } | null>(`(() => {
              const e = document.activeElement;
              if (!e || e.tagName !== 'A' || !e.hasAttribute('data-check-idx')) return null;
              const cs = getComputedStyle(e);
              return { idx: Number(e.getAttribute('data-check-idx')), text: (e.textContent || '').trim().slice(0, 30),
                       style: cs.outlineStyle, width: cs.outlineWidth };
            })()`);
            if (info && !reached.has(info.idx)) {
              reached.set(info.idx, {
                text: info.text,
                outline: info.style !== 'none' && parseFloat(info.width) >= 1,
              });
            }
          }
          const problems: string[] = [];
          if (count === 0) problems.push('no visible links found');
          if (reached.size < count) problems.push(`${count - reached.size} of ${count} links never reached by Tab`);
          const noOutline = [...reached.values()].filter((r) => !r.outline).map((r) => r.text);
          if (noOutline.length > 0) problems.push(`no outline on: ${noOutline.slice(0, 5).join(', ')}`);
          return problems;
        }),
      );
    }

    // ---- AC10 dark mode
    for (const route of threePages) {
      await check(`AC10 dark background and light text ${route}`, () =>
        withPage(real, route, { scheme: 'dark' }, async (p) => {
          const r = await p.eval<{ bg: number; fg: number; bgRaw: string; fgRaw: string }>(`(() => {
            ${luminanceFn}
            const cs = getComputedStyle(document.body);
            let bgRaw = cs.backgroundColor, bg = __lum(bgRaw);
            if (bg.a === 0) { bgRaw = getComputedStyle(document.documentElement).backgroundColor; bg = __lum(bgRaw); }
            return { bg: bg.a === 0 ? 1 : bg.l, fg: __lum(cs.color).l, bgRaw, fgRaw: cs.color };
          })()`);
          const problems: string[] = [];
          if (!(r.bg < 0.2)) problems.push(`background ${r.bgRaw} luminance ${r.bg.toFixed(3)} is not < 0.2`);
          if (!(r.fg > 0.6)) problems.push(`text ${r.fgRaw} luminance ${r.fg.toFixed(3)} is not > 0.6`);
          return problems;
        }),
      );
    }
    await check('AC10 chips distinguishable in dark mode on /', () =>
      withPage(real, '/', { scheme: 'dark' }, async (p) => {
        const byTone = await p.eval<Record<string, string>>(`(() => {
          const out = {};
          for (const c of document.querySelectorAll('.decision-chip')) {
            const t = c.getAttribute('data-tone') || '';
            if (!(t in out)) out[t] = getComputedStyle(c).backgroundColor;
          }
          return out;
        })()`);
        const tones = Object.keys(byTone);
        const problems: string[] = [];
        if (tones.length < 2) problems.push(`only tones present: ${tones.join(', ') || 'none'}`);
        for (let i = 0; i < tones.length; i++) {
          for (let j = i + 1; j < tones.length; j++) {
            if (byTone[tones[i] as string] === byTone[tones[j] as string]) {
              problems.push(`${tones[i]} and ${tones[j]} share ${byTone[tones[i] as string]}`);
            }
          }
        }
        return problems;
      }),
    );

    // ---- AC11 narrow window
    for (const route of ['/', '/work-items/002', '/view/002/status.md']) {
      await check(`AC11 no horizontal page scroll at 390px ${route}`, () =>
        withPage(real, route, { width: 390 }, async (p) => {
          const r = await p.eval<{ sw: number; cw: number }>(
            `({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`,
          );
          return r.sw <= r.cw ? [] : [`scrollWidth ${r.sw} > clientWidth ${r.cw}`];
        }),
      );
    }

    // ---- AC9
    for (const route of ['/', '/work-items/002']) {
      await check(`AC9 hashes and dates not split at 1366px ${route}`, () =>
        withPage(real, route, {}, async (p) => {
          const offenders = await p.eval<string[]>(`(() => {
            const out = [];
            for (const el of document.querySelectorAll('code, .nowrap')) {
              if (el.closest('.markdown-body')) continue;
              if (el.getClientRects().length > 1) out.push((el.textContent || '').trim().slice(0, 40));
            }
            return out;
          })()`);
          return offenders.length === 0 ? [] : [`split across lines: ${offenders.slice(0, 8).join(', ')}`];
        }),
      );
    }
    await check('AC9 inline code shown without backticks on /work-items/002', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<{ hasHash: boolean; ticks: number }>(`(() => {
          const cells = [...document.querySelectorAll('td.mat-column-workflowRevision')];
          return {
            hasHash: cells.some(td => [...td.querySelectorAll('code')].some(c => (c.textContent || '').trim() === '74c272b')),
            ticks: cells.filter(td => (td.textContent || '').includes('\`')).length,
          };
        })()`);
        const problems: string[] = [];
        if (!r.hasHash) problems.push('no workflow revision cell has 74c272b as <code>');
        if (r.ticks > 0) problems.push(`${r.ticks} cell(s) show a backtick`);
        return problems;
      }),
    );

    // ---- AC7
    await check('AC7 decision chips on / (002 verification approved, 001 code review grey)', () =>
      withPage(real, '/', {}, async (p) => {
        const r = await p.eval<{ approved: boolean; grey: boolean; rows: string[] }>(`(() => {
          const rows = [...document.querySelectorAll('tr[mat-row]')];
          const rowFor = id => rows.find(r => (r.querySelector('td')?.textContent || '').trim() === id);
          const r2 = rowFor('002'), r1 = rowFor('001');
          const approved = [...(r2?.querySelectorAll('.mat-column-verification .decision-chip[data-tone="approved"]') ?? [])]
            .some(c => /b1b5c98\\s+approved/.test(c.textContent || ''));
          const grey = [...(r1?.querySelectorAll('.mat-column-codeReview .decision-chip[data-tone="neutral"]') ?? [])]
            .some(c => (c.textContent || '').includes('not in a structured record'));
          return { approved, grey, rows: rows.map(r => (r.querySelector('td')?.textContent || '').trim()) };
        })()`);
        const problems: string[] = [];
        if (!r.approved) problems.push(`002 verification chip "b1b5c98 approved" with tone approved not found (rows: ${r.rows.join(',')})`);
        if (!r.grey) problems.push('001 code review neutral chip "not in a structured record" not found');
        return problems;
      }),
    );
    await check('AC7 changes-requested chip on /work-items/002', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const ok = await p.eval<boolean>(`[...document.querySelectorAll('.decision-chip[data-tone="changes"]')]
          .some(c => /74c272b\\s+changes requested/.test(c.textContent || ''))`);
        return ok ? [] : ['no .decision-chip[data-tone=changes] with "74c272b changes requested"'];
      }),
    );

    // ---- AC8
    await check('AC8 001 evidence cell links to /work-items/001#evidence', () =>
      withPage(real, '/', {}, async (p) => {
        const href = await p.eval<string | null>(`(() => {
          const row = [...document.querySelectorAll('tr[mat-row]')].find(r => (r.querySelector('td')?.textContent || '').trim() === '001');
          return row?.querySelector('.mat-column-evidence a')?.getAttribute('href') ?? null;
        })()`);
        return href === '/work-items/001#evidence' ? [] : [`href is ${JSON.stringify(href)}`];
      }),
    );
    await check('AC8 /work-items/001#evidence opens with Evidence at the top', () =>
      withPage(real, '/work-items/001#evidence', {}, async (p) => {
        const r = await p.eval<{ found: boolean; top?: number; maxScroll?: boolean }>(atTopExpr('evidence'));
        if (!r.found) return ['#evidence not found'];
        if ((r.top as number) >= -2 && (r.top as number) <= 24) return [];
        return r.maxScroll ? [] : [`top is ${r.top} and page is not at maximum scroll`];
      }),
    );

    // ---- AC2
    await check('AC2 001 evidence links idea.md#triage to /view', () =>
      withPage(real, '/work-items/001', {}, async (p) => {
        const ok = await p.eval<boolean>(`!!document.querySelector('a[href="/view/001/idea.md#triage"]')`);
        return ok ? [] : ['no a[href="/view/001/idea.md#triage"]'];
      }),
    );
    await check('AC2 /view/001/idea.md#triage opens with Triage at the top', () =>
      withPage(real, '/view/001/idea.md#triage', {}, async (p) => {
        const r = await p.eval<{ found: boolean; top?: number; maxScroll?: boolean }>(atTopExpr('triage'));
        if (!r.found) return ['#triage not found'];
        if ((r.top as number) >= -2 && (r.top as number) <= 24) return [];
        return r.maxScroll ? [] : [`top is ${r.top} and page is not at maximum scroll`];
      }),
    );

    // ---- AC1
    await check('AC1 report.md rendered as HTML', () =>
      withPage(real, reportPath, {}, async (p) => {
        const r = await p.eval<{ h1: boolean; table: boolean; code: boolean; font: string; text: string }>(`(() => {
          const body = document.querySelector('.markdown-body');
          const code = body?.querySelector(':not(pre) > code') ?? body?.querySelector('code');
          const text = body ? body.innerText : '';
          return { h1: !!body?.querySelector('h1'), table: !!body?.querySelector('table'), code: !!code,
                   font: code ? getComputedStyle(code).fontFamily : '',
                   text: [text.includes('|---|') ? '|---|' : '', text.includes('**') ? '**' : ''].filter(Boolean).join(' ') };
        })()`);
        const problems: string[] = [];
        if (!r.h1) problems.push('no h1');
        if (!r.table) problems.push('no table');
        if (!r.code) problems.push('no code');
        else if (!/mono|consolas/i.test(r.font)) problems.push(`code font is ${r.font}`);
        if (r.text) problems.push(`literal markers visible: ${r.text}`);
        return problems;
      }),
    );

    // ---- AC3
    await check('AC3 clicking a link in status.md opens the report in /view', () =>
      withPage(real, '/view/002/status.md', {}, async (p) => {
        const clicked = await p.eval<boolean>(`(() => {
          const a = document.querySelector('a[href="${reportPath}"]');
          if (!a) return false;
          a.click();
          return true;
        })()`);
        if (!clicked) return [`no a[href="${reportPath}"] in status.md`];
        await p.waitFor(
          `location.pathname === ${JSON.stringify(reportPath)} && document.querySelector('[data-ready] .markdown-body, .markdown-body')`,
          'navigation to the report',
        );
        return [];
      }),
    );
    await check('AC3 link outside docs/work-items shows as plain text (fixture)', () =>
      withPage(fixture, '/view/900/links.md', {}, async (p) => {
        const r = await p.eval<{ links: number; text: boolean }>(`({
          links: document.querySelectorAll('a[href*="CLAUDE"]').length,
          text: (document.querySelector('.markdown-body')?.textContent || '').includes('CLAUDE.md'),
        })`);
        const problems: string[] = [];
        if (r.links > 0) problems.push(`${r.links} link(s) to CLAUDE remain`);
        if (!r.text) problems.push('CLAUDE.md text missing');
        return problems;
      }),
    );

    // ---- AC4
    await check('AC4 Raw link returns the same bytes as the file on disk', () =>
      withPage(real, reportPath, {}, async (p) => {
        const href = await p.eval<string | null>(`document.querySelector('a.raw-link')?.getAttribute('href') ?? null`);
        const expected = '/files/002/verification/round-2/report.md';
        if (href !== expected) return [`raw link href is ${JSON.stringify(href)}`];
        const served = await httpGet(real + href);
        const disk = readFileSync(path.join(workItemsDir, '002', 'verification', 'round-2', 'report.md'));
        return served.equals(disk) ? [] : ['served bytes differ from disk'];
      }),
    );

    // ---- AC5
    await check('AC5 unsafe.md shows script and img as text (fixture)', () =>
      withPage(fixture, '/view/900/unsafe.md', {}, async (p) => {
        const r = await p.eval<{ img: number; script: number; text: string }>(`(() => {
          const b = document.querySelector('.markdown-body');
          return { img: b ? b.querySelectorAll('img').length : -1, script: b ? b.querySelectorAll('script').length : -1,
                   text: b ? b.innerText : '' };
        })()`);
        const problems: string[] = [];
        if (p.dialogs.length > 0) problems.push(`dialog opened: ${p.dialogs.join(', ')}`);
        if (r.img !== 0) problems.push(`${r.img} img element(s)`);
        if (r.script !== 0) problems.push(`${r.script} script element(s)`);
        if (!r.text.includes('<script>alert(1)</script>')) problems.push('script text not visible');
        if (!r.text.includes('<img src=x onerror=alert(1)>')) problems.push('img text not visible');
        return problems;
      }),
    );

    // ---- AC6
    await check('AC6 run-A/02-test.log shown unchanged in pre.text-file', () =>
      withPage(real, '/view/003/verification/run-A/02-test.log', {}, async (p) => {
        const r = await p.eval<{ text: string | null; crumb: boolean; raw: boolean }>(`({
          text: document.querySelector('pre.text-file')?.textContent ?? null,
          crumb: !!document.querySelector('.breadcrumb'),
          raw: !!document.querySelector('a.raw-link'),
        })`);
        const disk = readFileSync(path.join(workItemsDir, '003', 'verification', 'run-A', '02-test.log'), 'utf8');
        const problems: string[] = [];
        if (r.text === null) problems.push('no pre.text-file');
        else if (normalizeText(r.text) !== normalizeText(disk)) problems.push('text differs from the file on disk');
        if (!r.crumb) problems.push('no breadcrumb');
        if (!r.raw) problems.push('no Raw link');
        return problems;
      }),
    );

    // ---- AC13 (needs all real-server loads above)
    await check('AC13 requests go only to 127.0.0.1', async () => {
      const ignored = new Set(['data:', 'blob:', 'about:', 'chrome:', 'devtools:']);
      const bad = new Set<string>();
      for (const u of allRealRequests) {
        let url: URL;
        try {
          url = new URL(u);
        } catch {
          bad.add(u);
          continue;
        }
        if (ignored.has(url.protocol)) continue;
        if (url.hostname !== '127.0.0.1') bad.add(u);
      }
      return bad.size === 0 ? [] : [`non-local: ${[...bad].slice(0, 5).join(', ')}`];
    });
  } finally {
    // Close Chrome, then both servers, then the temp folder.
    if (cdp) {
      try {
        await Promise.race([cdp.send('Browser.close'), sleep(3000)]);
      } catch {
        // connection closes as the browser exits
      }
      cdp.close();
    }
    if (chrome && chrome.pid !== undefined) {
      const end = Date.now() + 3000;
      while (!chromeExited.done && Date.now() < end) await sleep(100);
      if (!chromeExited.done) {
        if (process.platform === 'win32') {
          spawnSync('taskkill', ['/pid', String(chrome.pid), '/T', '/F'], { stdio: 'ignore' });
        } else {
          chrome.kill('SIGKILL');
        }
        await sleep(500);
      }
    }
    if (realServer) await closeServer(realServer);
    if (fixtureServer) await closeServer(fixtureServer);
    await rm(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(() => undefined);
  }
}

try {
  await main();
} catch (err) {
  console.error(`check:ui crashed: ${(err as Error).message}`);
  failed++;
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
