// Browser acceptance check for work item 004 (spec-v2): drives headless Chrome over the DevTools protocol.
// Run through `npm run check:ui` (which builds first). Writes only to a temp folder; never inside the repo.
import { spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/app.ts';
import { startServer } from '../server/listen.ts';
import { GATE_QUESTION } from '../shared/derive.ts';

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

  /** Reloads the page and waits for the fresh document's data-ready marker. */
  async reload(): Promise<void> {
    await this.eval('window.__beforeReload = true');
    await this.cdp.send('Page.reload', {}, this.sessionId);
    await this.waitFor(
      "!window.__beforeReload && document.querySelector('[data-ready]')",
      '[data-ready] after reload',
    );
    await sleep(300);
  }

  /** Clicks the first element matching the selector; false when nothing matches. */
  async click(selector: string): Promise<boolean> {
    return this.eval<boolean>(`(() => {
      const e = document.querySelector(${JSON.stringify(selector)});
      if (!e) return false;
      e.click();
      return true;
    })()`);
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

function listen(options: { workItemsDir: string; now?: () => Date; repoRoot?: string }): Promise<http.Server> {
  return startServer(
    createApp({
      workItemsDir: options.workItemsDir, appDir,
      ...(options.now ? { now: options.now } : {}),
      ...(options.repoRoot ? { repoRoot: options.repoRoot } : {}),
    }),
    0,
  );
}

/** A temporary factory repository: a registry with a project that isn't cloned, and one Jira work item. */
function writeSettingsFixture(root: string): void {
  const item = path.join(root, 'docs', 'work-items', 'BVS-12');
  mkdirSync(item, { recursive: true });
  writeFileSync(path.join(root, 'factory.config.json'), JSON.stringify({
    version: 1,
    jira: { baseUrl: 'https://example.atlassian.net', boardId: 7, assignee: 'currentUser()', triggerStatus: 'Ready for Claude', reviewTransition: 'Review', pollMinutes: 10 },
    automation: { intake: true, implement: true, worktreesDir: '', claudeCommand: 'claude' },
    projects: [{
      id: 'blackvue-sync', jiraKeys: ['BVS'], path: path.join(root, 'not-cloned', 'blackvue-sync'), remote: 'https://github.com/example/blackvue-sync',
      defaultBranch: 'main', description: 'Syncs dashcam footage',
    }],
  }, null, 2));
  writeFileSync(path.join(item, 'status.md'), [
    '# BVS-12 — Status', '',
    '- **Title:** Sync over Wi-Fi only',
    '- **Jira:** [BVS-12](https://example.atlassian.net/browse/BVS-12)',
    '- **Current stage:** 6. Code review',
    '- **Next actor:** requester: review the PRs.', '',
    '## Projects', '',
    '| Project | Branch | Worktree | Commit | PR | State |',
    '|---|---|---|---|---|---|',
    '| blackvue-sync | `feature/BVS-12-wifi-only` | — | `abc1234` | [#7](https://github.com/example/blackvue-sync/pull/7) | PR open |', '',
    '## Evidence', '',
    '| Stage | Evidence | Date | Model | Workflow revision |',
    '|---|---|---|---|---|', '',
    '## History', '',
    '- 2026-11-29: taken in from Jira.', '',
  ].join('\n'));
  writeFileSync(path.join(item, 'jira.json'), JSON.stringify({
    key: 'BVS-12', url: 'https://example.atlassian.net/browse/BVS-12', summary: 's', snapshotUpdated: 'x', projects: ['blackvue-sync'],
    intake: { state: 'done', at: '2026-11-29T10:00:00Z', detail: '' },
    flags: { changedInJiraAt: '2026-11-30T09:00:00Z' },
  }));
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

// Fixed "today" for the fixture servers; the derived waits in the fixtures are written against it.
const FIXTURE_NOW = new Date(2026, 11, 10, 12, 0);

const GATE_IDS = ['spec-review', 'code-review', 'verification', 'product-review'] as const;
const GATE_NAMES = ['Spec review', 'Code review', 'Verification', 'Product review'];
const STATUS_IDS = ['passed', 'failed', 'in-progress', 'not-recorded', 'not-started'] as const;

// Page-side helpers shared by the probes below.
const PRE = String.raw`
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const rowIds = () => [...document.querySelectorAll('tbody tr[data-id]')].map((r) => r.getAttribute('data-id'));
const sig = (el) => {
  const cs = getComputedStyle(el);
  return [cs.backgroundColor, cs.backgroundImage, cs.borderTopStyle, cs.borderTopWidth, cs.borderTopColor].join('|');
};
const dotSigs = () => {
  const out = {};
  for (const dot of document.querySelectorAll('table .sf-st[data-status] .sf-dot')) {
    const st = dot.closest('.sf-st').getAttribute('data-status');
    if (!(st in out)) out[st] = sig(dot);
  }
  return out;
};
`;

const sorted = (xs: readonly string[]): string[] => [...xs].sort();
const sameSet = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && sorted(a).every((x, i) => x === sorted(b)[i]);

/** Problems for any two statuses that share a dot signature. */
function sigProblems(sigs: Record<string, string>, requireAll: boolean): string[] {
  const problems: string[] = [];
  const present = Object.keys(sigs);
  if (requireAll) {
    for (const s of STATUS_IDS) if (!present.includes(s)) problems.push(`status ${s} not present`);
  } else if (present.length < 3) {
    problems.push(`only statuses present: ${present.join(', ') || 'none'}`);
  }
  for (let i = 0; i < present.length; i++) {
    for (let j = i + 1; j < present.length; j++) {
      if (sigs[present[i] as string] === sigs[present[j] as string]) {
        problems.push(`${present[i]} and ${present[j]} share ${sigs[present[i] as string]}`);
      }
    }
  }
  return problems;
}

async function main(): Promise<void> {
  if (!existsSync(path.join(appDir, 'index.html'))) {
    console.error('Run npm run build first.');
    process.exitCode = 1;
    return;
  }

  const tmp = await mkdtemp(path.join(os.tmpdir(), 'dashboard-ui-'));
  let realServer: http.Server | undefined;
  let fixtureServer: http.Server | undefined;
  let orderServer: http.Server | undefined;
  let settingsServer: http.Server | undefined;
  let chrome: ChildProcess | undefined;
  let cdp: Cdp | undefined;
  const chromeExited = { done: false };

  try {
    // Fixture work items live in the temp folder, never in the repo.
    const uiFixtures = path.join(dashboardDir, 'server', 'test', 'fixtures', 'ui');
    const miscItems = path.join(tmp, 'misc-items');
    const orderItems = path.join(tmp, 'order-items');
    cpSync(path.join(uiFixtures, 'misc'), miscItems, { recursive: true });
    cpSync(path.join(uiFixtures, 'order'), orderItems, { recursive: true });
    mkdirSync(path.join(miscItems, '900'), { recursive: true });
    for (const f of ['unsafe.md', 'links.md']) {
      copyFileSync(
        path.join(dashboardDir, 'server', 'test', 'fixtures', 'render', f),
        path.join(miscItems, '900', f),
      );
    }

    realServer = await listen({ workItemsDir });
    fixtureServer = await listen({ workItemsDir: miscItems, now: () => FIXTURE_NOW });
    orderServer = await listen({ workItemsDir: orderItems, now: () => FIXTURE_NOW });
    const real = `http://127.0.0.1:${(realServer.address() as AddressInfo).port}`;
    const fixture = `http://127.0.0.1:${(fixtureServer.address() as AddressInfo).port}`;
    const order = `http://127.0.0.1:${(orderServer.address() as AddressInfo).port}`;
    const settingsRoot = path.join(tmp, 'settings-root');
    writeSettingsFixture(settingsRoot);
    settingsServer = await listen({ workItemsDir: path.join(settingsRoot, 'docs', 'work-items'), repoRoot: settingsRoot });
    const settings = `http://127.0.0.1:${(settingsServer.address() as AddressInfo).port}`;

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

    const allRequests: string[] = [];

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
        if (opts.track !== false) allRequests.push(...page.requests);
        await page.close();
      }
    }

    /** Waits until the page's path + query equals `expected`, then lets the list re-render. */
    async function waitUrl(p: Page, expected: string): Promise<void> {
      await p.waitFor(
        `location.pathname + location.search === ${JSON.stringify(expected)}`,
        `URL ${expected}`,
      );
      await sleep(250);
    }
    const idsOf = async (p: Page): Promise<string[]> =>
      p.eval<string[]>(`(() => { ${PRE} return rowIds(); })()`);
    const textOf = async (p: Page, selector: string): Promise<string | null> =>
      p.eval<string | null>(`(() => { ${PRE}
        const e = document.querySelector(${JSON.stringify(selector)});
        return e ? norm(e.textContent) : null; })()`);

    const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
    const reportPath = '/view/002/verification/round-2/report.md';
    const threePages = ['/', '/work-items/002', reportPath];
    const axeRoutes = ['/', '/?stage=shipped', '/work-items/002', reportPath];

    // ---- AC12 axe
    for (const scheme of ['light', 'dark'] as const) {
      for (const route of axeRoutes) {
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

    // ---- AC12 focus: every visible link and button is reachable by Tab with a visible outline
    for (const route of threePages) {
      await check(`AC12 Tab reaches every link and button with a visible outline ${route}`, () =>
        withPage(real, route, {}, async (p) => {
          const count = await p.eval<number>(`(() => {
            let n = 0;
            for (const a of document.querySelectorAll('a[href], button')) {
              if (a.getClientRects().length > 0) { a.setAttribute('data-check-idx', String(n)); n++; }
            }
            return n;
          })()`);
          const reached = new Map<number, { text: string; outline: boolean }>();
          for (let i = 0; i < count + 30 && reached.size < count; i++) {
            await p.pressTab();
            const info = await p.eval<{ idx: number; text: string; style: string; width: string } | null>(`(() => {
              const e = document.activeElement;
              if (!e || !e.hasAttribute('data-check-idx')) return null;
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
          if (count === 0) problems.push('no visible links or buttons found');
          if (reached.size < count) problems.push(`${count - reached.size} of ${count} controls never reached by Tab`);
          const noOutline = [...reached.values()].filter((r) => !r.outline).map((r) => r.text);
          if (noOutline.length > 0) problems.push(`no outline on: ${noOutline.slice(0, 5).join(', ')}`);
          return problems;
        }),
      );
    }

    // ---- AC12 pressed state
    await check('AC12 stage and who buttons expose aria-pressed on /', () =>
      withPage(real, '/', {}, async (p) => {
        const r = await p.eval<{ stations: string[]; segs: string[]; all: string | null }>(`({
          stations: [...document.querySelectorAll('.sf-station')].map(b => b.getAttribute('aria-pressed') || ''),
          segs: [...document.querySelectorAll('.sf-seg-btn')].map(b => b.getAttribute('aria-pressed') || ''),
          all: document.querySelector('.sf-seg-btn[data-who=""]')?.getAttribute('aria-pressed') ?? null,
        })`);
        const ok = (v: string): boolean => v === 'true' || v === 'false';
        const problems: string[] = [];
        if (r.stations.length !== 8) problems.push(`${r.stations.length} .sf-station buttons, expected 8`);
        if (r.segs.length !== 3) problems.push(`${r.segs.length} .sf-seg-btn buttons, expected 3`);
        if (![...r.stations, ...r.segs].every(ok)) problems.push('aria-pressed is not "true" or "false" on every button');
        if (r.all !== 'true') problems.push(`"All" aria-pressed is ${JSON.stringify(r.all)}`);
        return problems;
      }),
    );

    // ---- AC15 no Material
    for (const route of axeRoutes) {
      await check(`AC15 no MAT- elements on ${route}`, () =>
        withPage(real, route, {}, async (p) => {
          const tags = await p.eval<string[]>(
            `[...document.querySelectorAll('*')].map(e => e.tagName).filter(t => t.startsWith('MAT-'))`,
          );
          return tags.length === 0 ? [] : [`${tags.length} MAT- element(s): ${[...new Set(tags)].join(', ')}`];
        }),
      );
    }
    await check('AC15 package.json and package-lock.json list no Angular Material or CDK', async () => {
      const banned = ['@angular/material', '@angular/cdk'];
      const pkg = JSON.parse(readFileSync(path.join(dashboardDir, 'package.json'), 'utf8')) as Record<string, unknown>;
      const lock = JSON.parse(readFileSync(path.join(dashboardDir, 'package-lock.json'), 'utf8')) as {
        packages?: Record<string, Record<string, unknown>>;
      };
      const problems: string[] = [];
      const scan = (owner: string, rec: Record<string, unknown> | undefined): void => {
        for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
          const deps = rec?.[field] as Record<string, string> | undefined;
          for (const b of banned) if (deps && b in deps) problems.push(`${owner} ${field} lists ${b}`);
        }
      };
      scan('package.json', pkg);
      scan('package-lock.json root', lock.packages?.['']);
      return problems;
    });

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
    await check('AC10 five gate statuses distinguishable by shape in dark mode (order /)', () =>
      withPage(order, '/', { scheme: 'dark' }, async (p) => {
        const sigs = await p.eval<Record<string, string>>(`(() => { ${PRE} return dotSigs(); })()`);
        return sigProblems(sigs, true);
      }),
    );
    await check('AC10 you and claude markers differ in dark mode (order /)', () =>
      withPage(order, '/', { scheme: 'dark' }, async (p) => {
        const r = await p.eval<{ you: string | null; claude: string | null }>(`({
          you: (e => e ? getComputedStyle(e).backgroundColor : null)(document.querySelector('tbody .sf-who[data-actor="you"]')),
          claude: (e => e ? getComputedStyle(e).backgroundColor : null)(document.querySelector('tbody .sf-who[data-actor="claude"]')),
        })`);
        if (r.you === null || r.claude === null) return [`missing marker: you=${r.you} claude=${r.claude}`];
        return r.you === r.claude ? [`both have background ${r.you}`] : [];
      }),
    );
    await check('AC10 pressed and unpressed filter buttons differ in dark mode (order /)', () =>
      withPage(order, '/', { scheme: 'dark' }, async (p) => {
        const r = await p.eval<{ on: string | null; off: string | null }>(`({
          on: (e => e ? getComputedStyle(e).backgroundColor : null)(document.querySelector('.sf-seg-btn[aria-pressed="true"]')),
          off: (e => e ? getComputedStyle(e).backgroundColor : null)(document.querySelector('.sf-seg-btn[aria-pressed="false"]')),
        })`);
        if (r.on === null || r.off === null) return [`missing button: pressed=${r.on} unpressed=${r.off}`];
        return r.on === r.off ? [`both have background ${r.on}`] : [];
      }),
    );

    // ---- AC11 narrow window
    for (const [base, route] of [
      [real, '/'],
      [real, '/work-items/002'],
      [real, '/view/002/status.md'],
      [fixture, '/'],
    ] as const) {
      await check(`AC11 no horizontal page scroll at 390px ${base === real ? 'real' : 'fixture'} ${route}`, () =>
        withPage(base, route, { width: 390 }, async (p) => {
          const r = await p.eval<{ sw: number; cw: number }>(
            `({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`,
          );
          return r.sw <= r.cw ? [] : [`scrollWidth ${r.sw} > clientWidth ${r.cw}`];
        }),
      );
    }
    await check('AC11 rows are cards and stage strip wraps to two lines at 390px (real /)', () =>
      withPage(real, '/', { width: 390 }, async (p) => {
        const r = await p.eval<{ displays: string[]; theadH: number; tops: number[]; rows: number }>(`(() => {
          const rows = [...document.querySelectorAll('tbody tr')];
          const thead = document.querySelector('thead');
          return {
            rows: rows.length,
            displays: [...new Set(rows.map(r => getComputedStyle(r).display))],
            theadH: thead ? thead.getBoundingClientRect().height : -1,
            tops: [...new Set([...document.querySelectorAll('.sf-station')].map(e => Math.round(e.getBoundingClientRect().top)))],
          };
        })()`);
        const problems: string[] = [];
        if (r.rows === 0) problems.push('no rows');
        if (r.displays.length !== 1 || r.displays[0] !== 'grid') problems.push(`row display is ${r.displays.join(', ')}`);
        if (!(r.theadH >= 0 && r.theadH <= 1)) problems.push(`thead height ${r.theadH}`);
        if (r.tops.length !== 2) problems.push(`stations on ${r.tops.length} line(s) (${r.tops.join(', ')}), expected 2`);
        return problems;
      }),
    );
    await check('AC11 rows are table rows at 1366px (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const d = await p.eval<string[]>(
          `[...new Set([...document.querySelectorAll('tbody tr')].map(r => getComputedStyle(r).display))]`,
        );
        return d.length === 1 && d[0] === 'table-row' ? [] : [`row display is ${d.join(', ')}`];
      }),
    );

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
    await check('AC9 workflow revision shown as code without backticks on /work-items/002', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<{ hasHash: boolean; ticks: number; refs: number }>(`(() => {
          const refs = [...document.querySelectorAll('.sf-ev-ref')];
          return {
            refs: refs.length,
            hasHash: refs.some(e => [...e.querySelectorAll('code')].some(c => (c.textContent || '').trim() === '74c272b')),
            ticks: refs.filter(e => (e.textContent || '').includes('\`')).length,
          };
        })()`);
        const problems: string[] = [];
        if (r.refs === 0) problems.push('no .sf-ev-ref elements');
        if (!r.hasHash) problems.push('no .sf-ev-ref has 74c272b as <code>');
        if (r.ticks > 0) problems.push(`${r.ticks} .sf-ev-ref element(s) show a backtick`);
        return problems;
      }),
    );
    const longNext =
      'rewrite the overview so that every next step, including long ones like this one, which mentions tools/dashboard/src/app/overview-page.html, wraps onto further lines instead of being clipped';
    for (const width of [1366, 390]) {
      await check(`AC9 long next step wraps without clipping at ${width}px (fixture / 907)`, () =>
        withPage(fixture, '/', { width }, async (p) => {
          const r = await p.eval<{
            found: boolean; text: string; sw: number; cw: number; h: number; lh: number; ellipsis: number;
          }>(`(() => {
            ${PRE}
            const e = document.querySelector('tr[data-id="907"] .sf-next-text');
            if (!e) return { found: false, text: '', sw: 0, cw: 0, h: 0, lh: 0, ellipsis: 0 };
            const cs = getComputedStyle(e);
            const lh = parseFloat(cs.lineHeight) || 1.2 * parseFloat(cs.fontSize);
            const cell = e.closest('td.sf-c-next');
            const nodes = cell ? [cell, ...cell.querySelectorAll('*')] : [e];
            return { found: true, text: norm(e.textContent), sw: e.scrollWidth, cw: e.clientWidth,
                     h: e.getBoundingClientRect().height, lh,
                     ellipsis: nodes.filter(n => getComputedStyle(n).textOverflow === 'ellipsis').length };
          })()`);
          if (!r.found) return ['no tr[data-id="907"] .sf-next-text'];
          const problems: string[] = [];
          if (r.text !== longNext) problems.push(`text is ${JSON.stringify(r.text)}`);
          if (r.sw > r.cw + 1) problems.push(`scrollWidth ${r.sw} > clientWidth ${r.cw}`);
          if (!(r.h >= 1.8 * r.lh)) problems.push(`height ${r.h} is under 1.8 lines (line height ${r.lh})`);
          if (r.ellipsis > 0) problems.push(`${r.ellipsis} element(s) use text-overflow: ellipsis`);
          return problems;
        }),
      );
    }

    // ---- AC7 gate status in the overview
    await check('AC7 gate column headings on real /', () =>
      withPage(real, '/', {}, async (p) => {
        const names = await p.eval<string[]>(
          `[...document.querySelectorAll('th.sf-th-gate')].map(t => (t.textContent || '').replace(/\\s+/g, ' ').trim())`,
        );
        return JSON.stringify(names) === JSON.stringify(GATE_NAMES) ? [] : [`headings are ${JSON.stringify(names)}`];
      }),
    );
    await check('AC7 002 all passed and 001 spec passed, others not recorded, as links (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const r = await p.eval<Record<string, Record<string, { status: string | null; tag: string; href: string | null }>>>(`(() => {
          const out = {};
          for (const id of ['001', '002']) {
            out[id] = {};
            for (const g of ${JSON.stringify(GATE_IDS)}) {
              const el = document.querySelector('tr[data-id="' + id + '"] td[data-gate="' + g + '"] .sf-st');
              out[id][g] = el ? { status: el.getAttribute('data-status'), tag: el.tagName, href: el.getAttribute('href') } : { status: null, tag: '', href: null };
            }
          }
          return out;
        })()`);
        const problems: string[] = [];
        const expect = (id: string, g: string, status: string): void => {
          const c = r[id]?.[g];
          if (!c || c.status !== status) problems.push(`${id} ${g}: status ${c?.status ?? 'missing'}, expected ${status}`);
          else if (c.tag !== 'A' || c.href !== `/work-items/${id}#${g}`) {
            problems.push(`${id} ${g}: expected link /work-items/${id}#${g}, got ${c.tag} ${c.href}`);
          }
        };
        for (const g of GATE_IDS) expect('002', g, 'passed');
        expect('001', 'spec-review', 'passed');
        for (const g of ['code-review', 'verification', 'product-review']) expect('001', g, 'not-recorded');
        return problems;
      }),
    );
    await check('AC7 not-started marks are plain spans (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const tags = await p.eval<string[]>(
          `[...document.querySelectorAll('table .sf-st[data-status="not-started"]')].map(e => e.tagName)`,
        );
        const bad = tags.filter((t) => t !== 'SPAN');
        return bad.length === 0 ? [] : [`${bad.length} not-started mark(s) are ${[...new Set(bad)].join(', ')}`];
      }),
    );
    await check('AC7 gate status shapes differ in light mode (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const sigs = await p.eval<Record<string, string>>(`(() => { ${PRE} return dotSigs(); })()`);
        return sigProblems(sigs, false);
      }),
    );
    await check('AC7 in-progress, failed and not-started cells (order /)', () =>
      withPage(order, '/', {}, async (p) => {
        const r = await p.eval<Record<string, string | null>>(`(() => {
          const st = (id, g) => document.querySelector('tr[data-id="' + id + '"] td[data-gate="' + g + '"] .sf-st')?.getAttribute('data-status') ?? null;
          return { c903: st('903', 'code-review'), v904: st('904', 'verification'), p904: st('904', 'product-review') };
        })()`);
        const problems: string[] = [];
        if (r['c903'] !== 'in-progress') problems.push(`903 code-review is ${r['c903']}`);
        if (r['v904'] !== 'failed') problems.push(`904 verification is ${r['v904']}`);
        if (r['p904'] !== 'not-started') problems.push(`904 product-review is ${r['p904']}`);
        return problems;
      }),
    );

    // ---- AC8 evidence links
    await check('AC8 every row links All evidence to its evidence page (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const rows = await p.eval<Array<{ id: string; text: string; href: string | null }>>(`[...document.querySelectorAll('tbody tr[data-id]')].map(r => {
          const a = r.querySelector('td.sf-c-ev a');
          return { id: r.getAttribute('data-id') || '', text: (a?.textContent || '').replace(/\\s+/g, ' ').trim(), href: a?.getAttribute('href') ?? null };
        })`);
        const problems: string[] = [];
        if (rows.length === 0) problems.push('no rows');
        for (const r of rows) {
          if (r.text !== 'All evidence' || r.href !== `/work-items/${r.id}`) {
            problems.push(`${r.id}: ${JSON.stringify(r.text)} -> ${r.href}`);
          }
        }
        return problems;
      }),
    );
    await check('AC8 clicking 002 verification status opens its card at the top, highlighted (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        if (!(await p.click('tr[data-id="002"] td[data-gate="verification"] a.sf-st'))) {
          return ['no tr[data-id="002"] td[data-gate="verification"] a.sf-st'];
        }
        await p.waitFor(
          `location.pathname === '/work-items/002' && location.hash === '#verification' && document.getElementById('verification')`,
          'navigation to /work-items/002#verification',
        );
        await sleep(500);
        const r = await p.eval<{ found: boolean; top?: number; maxScroll?: boolean }>(atTopExpr('verification'));
        const s = await p.eval<{ target: boolean; shadow: string; outline: string }>(`(() => {
          const a = document.getElementById('verification');
          const cs = a ? getComputedStyle(a) : null;
          return { target: !!a && a.classList.contains('is-target'), shadow: cs ? cs.boxShadow : '', outline: cs ? cs.outlineStyle : '' };
        })()`);
        const problems: string[] = [];
        if (!r.found) return ['#verification not found'];
        if (!((r.top as number) >= -2 && (r.top as number) <= 24) && !r.maxScroll) {
          problems.push(`top is ${r.top} and page is not at maximum scroll`);
        }
        if (!s.target) problems.push('card has no .is-target');
        if (s.shadow === 'none' && s.outline === 'none') problems.push('target card has neither box-shadow nor outline');
        return problems;
      }),
    );

    // ---- AC17 stage strip
    await check('AC17 stage strip labels and counts (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const r = await p.eval<{ labels: string[]; ns: number[]; shipped: string | null; rows: number; all: string | null }>(`(() => {
          const n = (e) => (e?.textContent || '').replace(/\\s+/g, ' ').trim();
          return {
            labels: [...document.querySelectorAll('.sf-station .sf-station-label')].map(n),
            ns: [...document.querySelectorAll('.sf-station .sf-station-n')].map(e => Number(n(e))),
            shipped: n(document.querySelector('[data-station="shipped"] .sf-station-n')) || null,
            rows: document.querySelectorAll('tbody tr[data-id]').length,
            all: n(document.querySelector('.sf-seg-btn[data-who=""] .sf-seg-n')) || null,
          };
        })()`);
        const want = ['Specification', 'Spec review', 'Implementation', 'Code review', 'Verification', 'Product review', 'Ship', 'Shipped'];
        const problems: string[] = [];
        if (JSON.stringify(r.labels) !== JSON.stringify(want)) problems.push(`labels are ${JSON.stringify(r.labels)}`);
        if (r.shipped !== '3') problems.push(`shipped count is ${r.shipped}, expected 3`);
        const sum = r.ns.reduce((a, b) => a + b, 0);
        if (sum !== r.rows) problems.push(`station counts sum to ${sum}, rows are ${r.rows}`);
        if (String(r.rows) !== r.all) problems.push(`All count is ${r.all}, rows are ${r.rows}`);
        return problems;
      }),
    );
    await check('AC17 "on you" counts per station (order /)', () =>
      withPage(order, '/', {}, async (p) => {
        const r = await p.eval<Record<string, string | null>>(`(() => {
          const out = {};
          for (const s of document.querySelectorAll('.sf-station')) {
            const w = s.querySelector('.sf-who');
            out[s.getAttribute('data-station') || ''] = w ? (w.textContent || '').replace(/\\s+/g, ' ').trim() : null;
          }
          return out;
        })()`);
        const problems: string[] = [];
        for (const [station, text] of Object.entries(r)) {
          const want = station === 'verification' || station === 'spec-review' ? '1 on you' : null;
          if (text !== want) problems.push(`${station}: ${JSON.stringify(text)}, expected ${JSON.stringify(want)}`);
        }
        if (Object.keys(r).length !== 8) problems.push(`${Object.keys(r).length} stations`);
        return problems;
      }),
    );

    // ---- AC18 filters
    await check('AC18 shipped filter toggles on and off (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const problems: string[] = [];
        const total = (await idsOf(p)).length;
        if (!(await p.click('[data-station="shipped"]'))) return ['no [data-station="shipped"]'];
        await waitUrl(p, '/?stage=shipped');
        const ids = await idsOf(p);
        if (!sameSet(ids, ['001', '002', '003'])) problems.push(`rows with shipped filter: ${ids.join(',')}`);
        const pressed = await p.eval<string | null>(`document.querySelector('[data-station="shipped"]')?.getAttribute('aria-pressed') ?? null`);
        if (pressed !== 'true') problems.push(`shipped aria-pressed is ${pressed}`);
        if (!(await p.eval<boolean>(`!!document.querySelector('.sf-clear')`))) problems.push('no .sf-clear while filtered');
        await p.click('[data-station="shipped"]');
        await waitUrl(p, '/');
        const after = (await idsOf(p)).length;
        if (after !== total) problems.push(`after toggling off ${after} rows, expected ${total}`);
        return problems;
      }),
    );
    await check('AC18 shipped plus waiting-on-you shows the empty note, Clear filters resets (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const problems: string[] = [];
        await p.click('[data-station="shipped"]');
        await waitUrl(p, '/?stage=shipped');
        if (!(await p.click('[data-who="you"]'))) return ['no [data-who="you"]'];
        await waitUrl(p, '/?stage=shipped&who=you');
        const note = await textOf(p, '#no-rows');
        if (note !== 'No items match these filters.') problems.push(`#no-rows text is ${JSON.stringify(note)}`);
        if (!(await p.click('.sf-clear'))) return [...problems, 'no .sf-clear'];
        await waitUrl(p, '/');
        return problems;
      }),
    );
    await check('AC18 filter survives a reload (real /?stage=shipped)', () =>
      withPage(real, '/?stage=shipped', {}, async (p) => {
        await p.reload();
        const problems: string[] = [];
        const ids = await idsOf(p);
        if (!sameSet(ids, ['001', '002', '003'])) problems.push(`rows after reload: ${ids.join(',')}`);
        const pressed = await p.eval<string | null>(`document.querySelector('[data-station="shipped"]')?.getAttribute('aria-pressed') ?? null`);
        if (pressed !== 'true') problems.push(`shipped aria-pressed is ${pressed}`);
        return problems;
      }),
    );
    await check('AC18 browser Back restores the previous filter (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        await p.click('[data-station="shipped"]');
        await waitUrl(p, '/?stage=shipped');
        await p.click('[data-station="shipped"]');
        await waitUrl(p, '/');
        await p.eval('history.back()');
        await waitUrl(p, '/?stage=shipped');
        const ids = await idsOf(p);
        return sameSet(ids, ['001', '002', '003']) ? [] : [`rows after Back: ${ids.join(',')}`];
      }),
    );
    await check('AC18 With Claude filter lists only 907 (fixture /)', () =>
      withPage(fixture, '/', {}, async (p) => {
        const problems: string[] = [];
        const n = await textOf(p, '[data-who="claude"] .sf-seg-n');
        if (n !== '1') problems.push(`With Claude count is ${n}`);
        if (!(await p.click('[data-who="claude"]'))) return [...problems, 'no [data-who="claude"]'];
        await waitUrl(p, '/?who=claude');
        const ids = await idsOf(p);
        if (!sameSet(ids, ['907'])) problems.push(`rows: ${ids.join(',')}`);
        return problems;
      }),
    );

    // ---- AC19 actor and next step
    await check('AC19 actor markers and next steps (order / and fixture /)', async () => {
      const probe = (id: string): string => `(() => { ${PRE}
        const r = document.querySelector('tr[data-id="${id}"]');
        const w = r?.querySelector('.sf-who');
        const t = r?.querySelector('.sf-next-text');
        const cs = w ? getComputedStyle(w) : null;
        const alpha = (c) => { const cv = document.createElement('canvas'); cv.width = cv.height = 1;
          const x = cv.getContext('2d', { willReadFrequently: true }); x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1);
          return x.getImageData(0, 0, 1, 1).data[3]; };
        return { found: !!r, actor: w?.getAttribute('data-actor') ?? null, label: w ? norm(w.textContent) : null,
                 bgAlpha: cs ? alpha(cs.backgroundColor) : -1,
                 border: cs ? cs.borderTopStyle !== 'none' && parseFloat(cs.borderTopWidth) > 0 && alpha(cs.borderTopColor) > 0 : false,
                 text: t ? norm(t.textContent) : null };
      })()`;
      type Probe = { found: boolean; actor: string | null; label: string | null; bgAlpha: number; border: boolean; text: string | null };
      const problems: string[] = [];
      const o = await withPage(order, '/', {}, async (p) => ({
        a901: await p.eval<Probe>(probe('901')),
        a903: await p.eval<Probe>(probe('903')),
      }));
      const f = await withPage(fixture, '/', {}, async (p) => p.eval<Probe>(probe('906')));
      if (!o.a901.found || o.a901.actor !== 'you' || o.a901.label !== 'You') problems.push(`901 marker ${JSON.stringify(o.a901)}`);
      else if (o.a901.bgAlpha === 0) problems.push('901 You marker has a transparent background');
      if (o.a901.text !== 'decide on the verification of aaaaaaa, then /gate 901 verification aaaaaaa <decision>') {
        problems.push(`901 next text ${JSON.stringify(o.a901.text)}`);
      }
      if (!o.a903.found || o.a903.actor !== 'claude' || o.a903.label !== 'Claude') problems.push(`903 marker ${JSON.stringify(o.a903)}`);
      else {
        if (o.a903.bgAlpha !== 0) problems.push('903 Claude marker background is not transparent');
        if (!o.a903.border) problems.push('903 Claude marker has no solid border');
      }
      if (o.a903.text !== 'prepare the code review of ccccccc') problems.push(`903 next text ${JSON.stringify(o.a903.text)}`);
      if (!f.found || f.actor !== 'other' || f.label !== 'Other') problems.push(`906 marker ${JSON.stringify(f)}`);
      else if (f.bgAlpha !== 0) problems.push('906 Other marker background is not transparent');
      if (f.text !== 'Someone else: check the release notes with the team.') problems.push(`906 next text ${JSON.stringify(f.text)}`);
      return problems;
    });
    await check('AC19 shipped 001 shows only its shipped date (real /)', () =>
      withPage(real, '/', {}, async (p) => {
        const r = await p.eval<{ text: string | null; who: number }>(`(() => {
          const c = document.querySelector('tr[data-id="001"] td.sf-c-next');
          return { text: c ? (c.textContent || '').replace(/\\s+/g, ' ').trim() : null, who: c ? c.querySelectorAll('.sf-who').length : -1 };
        })()`);
        const problems: string[] = [];
        if (r.text !== 'Shipped 27 Nov') problems.push(`next cell text is ${JSON.stringify(r.text)}`);
        if (r.who !== 0) problems.push(`${r.who} .sf-who in the cell`);
        return problems;
      }),
    );

    // ---- AC20 waits
    await check('AC20 waits and late colouring (order /)', () =>
      withPage(order, '/', {}, async (p) => {
        const r = await p.eval<Record<string, { text: string; late: boolean; color: string } | null>>(`(() => {
          const out = {};
          for (const id of ['901', '902', '903']) {
            const w = document.querySelector('tr[data-id="' + id + '"] td.sf-c-next .sf-wait');
            out[id] = w ? { text: (w.textContent || '').replace(/\\s+/g, ' ').trim(), late: w.classList.contains('is-late'), color: getComputedStyle(w).color } : null;
          }
          return out;
        })()`);
        const summary = await textOf(p, '#summary');
        const problems: string[] = [];
        const want: Array<[string, string, boolean]> = [['901', 'waiting 3 d', true], ['902', 'waiting today', false], ['903', 'for 1 d', false]];
        for (const [id, text, late] of want) {
          const w = r[id];
          if (!w) problems.push(`${id}: no .sf-wait`);
          else if (w.text !== text || w.late !== late) problems.push(`${id}: ${JSON.stringify(w.text)} late=${w.late}, expected ${JSON.stringify(text)} late=${late}`);
        }
        if (r['901'] && r['902'] && r['901'].color === r['902'].color) problems.push(`901 and 902 waits share colour ${r['901'].color}`);
        if (!summary || !summary.includes('Longest wait: 901')) problems.push(`#summary is ${JSON.stringify(summary)}`);
        return problems;
      }),
    );

    // ---- AC21 evidence page
    await check('AC21 header and links of /work-items/002 (real)', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<{ meta: string; h1: string; next: string; status: boolean }>(`(() => { ${PRE}
          return { meta: norm(document.querySelector('.sf-item-meta')?.textContent), h1: norm(document.querySelector('h1')?.textContent),
                   next: norm(document.querySelector('.sf-item-next')?.textContent),
                   status: !!document.querySelector('a[href="/view/002/status.md"]') };
        })()`);
        const problems: string[] = [];
        if (!r.meta.includes('002') || !r.meta.includes('Stage: Shipped')) problems.push(`meta is ${JSON.stringify(r.meta)}`);
        if (!r.h1.includes('Gate feedback recorded on the work item, linked to commits')) problems.push(`h1 is ${JSON.stringify(r.h1)}`);
        if (!r.next.includes('requester. Use /gate at real code-review')) problems.push(`next step is ${JSON.stringify(r.next)}`);
        if (!r.status) problems.push('no a[href="/view/002/status.md"]');
        return problems;
      }),
    );
    await check('AC21 gate cards of /work-items/002 (real)', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<Array<{ id: string; passed: boolean; what: string }>>(`(() => { ${PRE}
          return [...document.querySelectorAll('article.sf-gate')].slice(0, 4).map(a => ({
            id: a.id, passed: !!a.querySelector('.sf-st[data-status="passed"]'), what: norm(a.querySelector('.sf-gate-what')?.textContent) }));
        })()`);
        const problems: string[] = [];
        if (JSON.stringify(r.map((c) => c.id)) !== JSON.stringify(GATE_IDS)) problems.push(`card ids are ${r.map((c) => c.id).join(',')}`);
        for (const c of r) {
          if (!c.passed) problems.push(`${c.id} is not passed`);
          const q = GATE_QUESTION[c.id as keyof typeof GATE_QUESTION];
          if (c.what !== q.replace(/\s+/g, ' ').trim()) problems.push(`${c.id} question is ${JSON.stringify(c.what)}`);
        }
        return problems;
      }),
    );
    await check('AC21 verification card entries of /work-items/002 (real)', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<{ ev: number; dec: Array<{ title: string; href: string | null; ref: string }> }>(`(() => { ${PRE}
          const card = document.getElementById('verification');
          return { ev: card ? card.querySelectorAll('li[data-kind="evidence"]').length : -1,
                   dec: card ? [...card.querySelectorAll('li[data-kind="decision"]')].map(li => ({
                     title: norm(li.querySelector('.sf-ev-title')?.textContent), href: li.querySelector('a.sf-ev-title')?.getAttribute('href') ?? null,
                     ref: norm(li.querySelector('.sf-ev-ref')?.textContent) })) : [] };
        })()`);
        const want = [
          { title: 'Round 1: changes requested', href: '/view/002/feedback/verification-74c272b.md', ref: '74c272b' },
          { title: 'Round 1: approved', href: '/view/002/feedback/verification-b1b5c98.md', ref: 'b1b5c98' },
        ];
        const problems: string[] = [];
        if (r.ev !== 4) problems.push(`${r.ev} evidence entries, expected 4`);
        if (JSON.stringify(r.dec) !== JSON.stringify(want)) problems.push(`decisions are ${JSON.stringify(r.dec)}`);
        return problems;
      }),
    );
    await check('AC21 other stages and history of /work-items/002 (real)', () =>
      withPage(real, '/work-items/002', {}, async (p) => {
        const r = await p.eval<{ stages: string[]; history: number }>(`({
          stages: [...document.querySelectorAll('#other-stages section[data-stage]')].map(s => s.getAttribute('data-stage') || ''),
          history: document.querySelectorAll('ol.sf-history > li').length,
        })`);
        const problems: string[] = [];
        if (JSON.stringify(r.stages) !== JSON.stringify(['1', '2', '3', '5', '9'])) problems.push(`stage groups ${JSON.stringify(r.stages)}`);
        if (r.history !== 15) problems.push(`${r.history} history lines, expected 15`);
        return problems;
      }),
    );
    await check('AC21 code review card of /work-items/001 is Not recorded with 2 evidence entries (real)', () =>
      withPage(real, '/work-items/001', {}, async (p) => {
        const r = await p.eval<{ notRecorded: boolean; ev: number }>(`(() => {
          const c = document.getElementById('code-review');
          return { notRecorded: !!c?.querySelector('.sf-st[data-status="not-recorded"]'), ev: c ? c.querySelectorAll('li[data-kind="evidence"]').length : -1 };
        })()`);
        const problems: string[] = [];
        if (!r.notRecorded) problems.push('no .sf-st[data-status=not-recorded] in #code-review');
        if (r.ev !== 2) problems.push(`${r.ev} evidence entries, expected 2`);
        return problems;
      }),
    );

    // ---- AC22 order and summary
    await check('AC22 urgency order and summary sentence (order /)', () =>
      withPage(order, '/', {}, async (p) => {
        const ids = await idsOf(p);
        const summary = await textOf(p, '#summary');
        const problems: string[] = [];
        if (JSON.stringify(ids) !== JSON.stringify(['901', '902', '903', '904', '905'])) problems.push(`row order ${ids.join(',')}`);
        const want = 'Waiting on you: 2 of 4 open items. Longest wait: 901 in Verification, 3 d.';
        if (summary !== want) problems.push(`summary is ${JSON.stringify(summary)}`);
        return problems;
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
        const clicked = await p.click(`a[href="${reportPath}"]`);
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

    // ---- Settings page and Jira work items (temporary factory repository)
    for (const scheme of ['light', 'dark'] as const) {
      for (const route of ['/settings', '/work-items/BVS-12']) {
        await check(`SET axe WCAG 2.2 AA ${route} (${scheme})`, () =>
          withPage(settings, route, { scheme }, async (p) => {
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

    await check('SET settings show the registry, the missing clone and its Clone button', () =>
      withPage(settings, '/settings', {}, async (p) => {
        const r = await p.eval<{ board: string; id: string; check: string; clone: string }>(`(() => { ${PRE} return {
          board: document.getElementById('jira-boardId')?.value ?? '',
          id: document.querySelector('[data-project="blackvue-sync"] input')?.value ?? '',
          check: norm(document.querySelector('[data-project="blackvue-sync"] .sf-cfg-check')?.textContent),
          clone: norm([...document.querySelectorAll('[data-project="blackvue-sync"] button')].map(b => b.textContent).join('|')),
        }; })()`);
        const problems: string[] = [];
        if (r.board !== '7') problems.push(`board ID field is ${JSON.stringify(r.board)}`);
        if (r.id !== 'blackvue-sync') problems.push(`project ID field is ${JSON.stringify(r.id)}`);
        if (!r.check.includes('not on this computer: clone it')) problems.push(`check text is ${JSON.stringify(r.check)}`);
        if (!r.clone.includes('Clone into')) problems.push(`buttons: ${JSON.stringify(r.clone)}`);
        return problems;
      }),
    );

    await check('SET saving shows field errors, then saves a corrected value to factory.config.json', () =>
      withPage(settings, '/settings', {}, async (p) => {
        const setBoard = (v: string): Promise<unknown> => p.eval(`(() => {
          const i = document.getElementById('jira-boardId');
          i.value = ${JSON.stringify(v)};
          i.dispatchEvent(new Event('input', { bubbles: true }));
          document.querySelector('button[type="submit"]').click();
          return true; })()`);
        const problems: string[] = [];
        await setBoard('abc');
        await p.waitFor(`document.getElementById('jira-boardId').getAttribute('aria-invalid') === 'true'`, 'board ID marked invalid');
        const err = await textOf(p, '#jira-boardId-err');
        if (err !== 'must be a positive whole number') problems.push(`field error is ${JSON.stringify(err)}`);
        const onDisk1 = JSON.parse(readFileSync(path.join(settingsRoot, 'factory.config.json'), 'utf8')) as { jira: { boardId: unknown } };
        if (onDisk1.jira.boardId !== 7) problems.push('the invalid value reached the file');
        await setBoard('42');
        await p.waitFor(`(document.querySelector('.sf-cfg-msg')?.textContent || '').includes('Saved')`, 'saved message');
        const onDisk2 = JSON.parse(readFileSync(path.join(settingsRoot, 'factory.config.json'), 'utf8')) as { jira: { boardId: unknown } };
        if (onDisk2.jira.boardId !== 42) problems.push(`boardId on disk is ${JSON.stringify(onDisk2.jira.boardId)}`);
        return problems;
      }),
    );

    await check('SET Jira work item: listed with its project and notice; details show the Jira link and Projects table', async () => {
      const problems: string[] = [];
      await withPage(settings, '/', {}, async (p) => {
        const t = await textOf(p, 'tr[data-id="BVS-12"] .sf-c-title');
        if (!t || !t.includes('blackvue-sync') || !t.includes('Ticket changed in Jira')) problems.push(`overview title cell: ${JSON.stringify(t)}`);
        const link = await p.eval<string | null>(`document.querySelector('.sf-settings-link')?.getAttribute('href') ?? null`);
        if (link !== '/settings') problems.push(`settings link is ${JSON.stringify(link)}`);
      });
      await withPage(settings, '/work-items/BVS-12', {}, async (p) => {
        const r = await p.eval<{ jira: string | null; rows: string[] }>(`(() => { ${PRE} return {
          jira: [...document.querySelectorAll('.sf-item-links a')].find(a => a.textContent.includes('Jira'))?.getAttribute('href') ?? null,
          rows: [...document.querySelectorAll('.sf-projects tbody tr')].map(r => norm(r.textContent)),
        }; })()`);
        if (r.jira !== 'https://example.atlassian.net/browse/BVS-12') problems.push(`Jira link is ${JSON.stringify(r.jira)}`);
        if (r.rows.length !== 1 || !r.rows[0]?.includes('PR #7') || !r.rows[0]?.includes('feature/BVS-12-wifi-only')) {
          problems.push(`project rows: ${JSON.stringify(r.rows)}`);
        }
      });
      return problems;
    });

    // ---- AC13 (needs all page loads above)
    await check('AC13 requests go only to 127.0.0.1 and no font files are fetched', async () => {
      const ignored = new Set(['data:', 'blob:', 'about:', 'chrome:', 'devtools:']);
      const bad = new Set<string>();
      const fonts = new Set<string>();
      for (const u of allRequests) {
        if (/\.(woff2?|ttf|otf|eot)(\?|#|$)/i.test(u)) fonts.add(u);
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
      const problems: string[] = [];
      if (bad.size > 0) problems.push(`non-local: ${[...bad].slice(0, 5).join(', ')}`);
      if (fonts.size > 0) problems.push(`font requests: ${[...fonts].slice(0, 5).join(', ')}`);
      return problems;
    });
  } finally {
    // Close Chrome, then the servers, then the temp folder.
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
    if (orderServer) await closeServer(orderServer);
    if (settingsServer) await closeServer(settingsServer);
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
