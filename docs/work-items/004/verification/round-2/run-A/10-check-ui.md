# Step 10: npm run check:ui

The step-3 server (PID 1700) kept running during this step; check:ui rebuilds dist first.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo/tools/dashboard`
```
$ npm run check:ui

> dashboard@0.0.0 check:ui
> npm run build && node --disable-warning=ExperimentalWarning scripts/check-ui.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

❯ Building...
✔ Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-DYUWPLEL.js    | main          | 391.50 kB |               115.93 kB
styles-G2DRDK7Y.css | styles        |  13.57 kB |                 2.96 kB

                    | Initial total | 405.07 kB |               118.89 kB

Application bundle generation complete. [2.935 seconds] - 2026-11-28T16:37:25.443Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\tools\dashboard\dist\dashboard

PASS AC12 axe WCAG 2.2 AA / (light)
PASS AC12 axe WCAG 2.2 AA /?stage=shipped (light)
PASS AC12 axe WCAG 2.2 AA /work-items/002 (light)
PASS AC12 axe WCAG 2.2 AA /view/002/verification/round-2/report.md (light)
PASS AC12 axe WCAG 2.2 AA / (dark)
PASS AC12 axe WCAG 2.2 AA /?stage=shipped (dark)
PASS AC12 axe WCAG 2.2 AA /work-items/002 (dark)
PASS AC12 axe WCAG 2.2 AA /view/002/verification/round-2/report.md (dark)
PASS AC12 Tab reaches every link and button with a visible outline /
PASS AC12 Tab reaches every link and button with a visible outline /work-items/002
PASS AC12 Tab reaches every link and button with a visible outline /view/002/verification/round-2/report.md
PASS AC12 stage and who buttons expose aria-pressed on /
PASS AC15 no MAT- elements on /
PASS AC15 no MAT- elements on /?stage=shipped
PASS AC15 no MAT- elements on /work-items/002
PASS AC15 no MAT- elements on /view/002/verification/round-2/report.md
PASS AC15 package.json and package-lock.json list no Angular Material or CDK
PASS AC10 dark background and light text /
PASS AC10 dark background and light text /work-items/002
PASS AC10 dark background and light text /view/002/verification/round-2/report.md
[... excerpt: lines 1-40 and the last 15 of 87 lines; full output in 10-check-ui.log ...]
PASS AC21 gate cards of /work-items/002 (real)
PASS AC21 verification card entries of /work-items/002 (real)
PASS AC21 other stages and history of /work-items/002 (real)
PASS AC21 code review card of /work-items/001 is Not recorded with 2 evidence entries (real)
PASS AC22 urgency order and summary sentence (order /)
PASS AC2 001 evidence links idea.md#triage to /view
PASS AC2 /view/001/idea.md#triage opens with Triage at the top
PASS AC1 report.md rendered as HTML
PASS AC3 clicking a link in status.md opens the report in /view
PASS AC3 link outside docs/work-items shows as plain text (fixture)
PASS AC4 Raw link returns the same bytes as the file on disk
PASS AC5 unsafe.md shows script and img as text (fixture)
PASS AC6 run-A/02-test.log shown unchanged in pre.text-file
PASS AC13 requests go only to 127.0.0.1 and no font files are fetched
65 passed, 1 failed
exit code: 1
```

Summary line printed: `65 passed, 1 failed`; npm exit code 1. The failed check: `FAIL AC9 hashes and dates not split at 1366px /: split across lines: npm start --prefix tools/dashboard`.

## Source of the checks named AC7, AC9, AC12, AC17, AC18, AC20, AC21, AC22 (quoted without judgement)

Context lines used by these checks (quoted first): servers and clock set-up `scripts/check-ui.ts:339` (`FIXTURE_NOW`) and `:401-421` (`real` = the clone's `docs/work-items`; `fixture` = copy of `server/test/fixtures/ui/misc` + render fixtures; `order` = copy of `server/test/fixtures/ui/order`, both with the fixed clock), shared in-page helpers `:346-384`, `withPage` `:451-486`.

### FIXTURE_NOW: `scripts/check-ui.ts:339-339`

```ts
  339  const FIXTURE_NOW = new Date(2026, 11, 10, 12, 0);
```

### Server set-up: `scripts/check-ui.ts:401-421`

```ts
  401    try {
  402      // Fixture work items live in the temp folder, never in the repo.
  403      const uiFixtures = path.join(dashboardDir, 'server', 'test', 'fixtures', 'ui');
  404      const miscItems = path.join(tmp, 'misc-items');
  405      const orderItems = path.join(tmp, 'order-items');
  406      cpSync(path.join(uiFixtures, 'misc'), miscItems, { recursive: true });
  407      cpSync(path.join(uiFixtures, 'order'), orderItems, { recursive: true });
  408      mkdirSync(path.join(miscItems, '900'), { recursive: true });
  409      for (const f of ['unsafe.md', 'links.md']) {
  410        copyFileSync(
  411          path.join(dashboardDir, 'server', 'test', 'fixtures', 'render', f),
  412          path.join(miscItems, '900', f),
  413        );
  414      }
  415  
  416      realServer = await listen({ workItemsDir });
  417      fixtureServer = await listen({ workItemsDir: miscItems, now: () => FIXTURE_NOW });
  418      orderServer = await listen({ workItemsDir: orderItems, now: () => FIXTURE_NOW });
  419      const real = `http://127.0.0.1:${(realServer.address() as AddressInfo).port}`;
  420      const fixture = `http://127.0.0.1:${(fixtureServer.address() as AddressInfo).port}`;
  421      const order = `http://127.0.0.1:${(orderServer.address() as AddressInfo).port}`;
```

### In-page helpers (PRE, sig, dotSigs, sigProblems): `scripts/check-ui.ts:346-384`

```ts
  346  const PRE = String.raw`
  347  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
  348  const rowIds = () => [...document.querySelectorAll('tbody tr[data-id]')].map((r) => r.getAttribute('data-id'));
  349  const sig = (el) => {
  350    const cs = getComputedStyle(el);
  351    return [cs.backgroundColor, cs.backgroundImage, cs.borderTopStyle, cs.borderTopWidth, cs.borderTopColor].join('|');
  352  };
  353  const dotSigs = () => {
  354    const out = {};
  355    for (const dot of document.querySelectorAll('table .sf-st[data-status] .sf-dot')) {
  356      const st = dot.closest('.sf-st').getAttribute('data-status');
  357      if (!(st in out)) out[st] = sig(dot);
  358    }
  359    return out;
  360  };
  361  `;
  362  
  363  const sorted = (xs: readonly string[]): string[] => [...xs].sort();
  364  const sameSet = (a: readonly string[], b: readonly string[]): boolean =>
  365    a.length === b.length && sorted(a).every((x, i) => x === sorted(b)[i]);
  366  
  367  /** Problems for any two statuses that share a dot signature. */
  368  function sigProblems(sigs: Record<string, string>, requireAll: boolean): string[] {
  369    const problems: string[] = [];
  370    const present = Object.keys(sigs);
  371    if (requireAll) {
  372      for (const s of STATUS_IDS) if (!present.includes(s)) problems.push(`status ${s} not present`);
  373    } else if (present.length < 3) {
  374      problems.push(`only statuses present: ${present.join(', ') || 'none'}`);
  375    }
  376    for (let i = 0; i < present.length; i++) {
  377      for (let j = i + 1; j < present.length; j++) {
  378        if (sigs[present[i] as string] === sigs[present[j] as string]) {
  379          problems.push(`${present[i]} and ${present[j]} share ${sigs[present[i] as string]}`);
  380        }
  381      }
  382    }
  383    return problems;
  384  }
```

### withPage and page set-up: `scripts/check-ui.ts:430-486`

```ts
  430          `--user-data-dir=${profile}`,
  431          '--no-first-run',
  432          '--no-default-browser-check',
  433          '--disable-extensions',
  434          '--disable-background-networking',
  435          '--disable-component-update',
  436          '--disable-sync',
  437          'about:blank',
  438        ],
  439        { stdio: 'ignore' },
  440      );
  441      chrome.once('exit', () => {
  442        chromeExited.done = true;
  443      });
  444      const { port, browserPath } = await waitForDevToolsPort(profile);
  445      cdp = await Cdp.connect(`ws://127.0.0.1:${port}${browserPath}`);
  446      const browser = cdp;
  447  
  448      const allRequests: string[] = [];
  449  
  450      /** Opens a page, loads it, runs fn, and always closes the page. */
  451      async function withPage<T>(
  452        base: string,
  453        route: string,
  454        opts: { width?: number; scheme?: Scheme; track?: boolean },
  455        fn: (p: Page) => Promise<T>,
  456      ): Promise<T> {
  457        const page = await Page.open(browser, opts.width ?? 1366, opts.scheme ?? 'light');
  458        try {
  459          await page.goto(base + route);
  460          return await fn(page);
  461        } finally {
  462          if (opts.track !== false) allRequests.push(...page.requests);
  463          await page.close();
  464        }
  465      }
  466  
  467      /** Waits until the page's path + query equals `expected`, then lets the list re-render. */
  468      async function waitUrl(p: Page, expected: string): Promise<void> {
  469        await p.waitFor(
  470          `location.pathname + location.search === ${JSON.stringify(expected)}`,
  471          `URL ${expected}`,
  472        );
  473        await sleep(250);
  474      }
  475      const idsOf = async (p: Page): Promise<string[]> =>
  476        p.eval<string[]>(`(() => { ${PRE} return rowIds(); })()`);
  477      const textOf = async (p: Page, selector: string): Promise<string | null> =>
  478        p.eval<string | null>(`(() => { ${PRE}
  479          const e = document.querySelector(${JSON.stringify(selector)});
  480          return e ? norm(e.textContent) : null; })()`);
  481  
  482      const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  483      const reportPath = '/view/002/verification/round-2/report.md';
  484      const threePages = ['/', '/work-items/002', reportPath];
  485      const axeRoutes = ['/', '/?stage=shipped', '/work-items/002', reportPath];
  486  
```

### AC12 (axe, Tab focus, pressed state): `scripts/check-ui.ts:487-558`

```ts
  487      // ---- AC12 axe
  488      for (const scheme of ['light', 'dark'] as const) {
  489        for (const route of axeRoutes) {
  490          await check(`AC12 axe WCAG 2.2 AA ${route} (${scheme})`, () =>
  491            withPage(real, route, { scheme }, async (p) => {
  492              await p.eval(axeSource);
  493              const violations = await p.eval<Array<{ id: string; impact: string; nodes: string[] }>>(
  494                `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] } })
  495                   .then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 5).map(n => n.target.join(' ')) })))`,
  496              );
  497              return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.join('; ')}`);
  498            }),
  499          );
  500        }
  501      }
  502  
  503      // ---- AC12 focus: every visible link and button is reachable by Tab with a visible outline
  504      for (const route of threePages) {
  505        await check(`AC12 Tab reaches every link and button with a visible outline ${route}`, () =>
  506          withPage(real, route, {}, async (p) => {
  507            const count = await p.eval<number>(`(() => {
  508              let n = 0;
  509              for (const a of document.querySelectorAll('a[href], button')) {
  510                if (a.getClientRects().length > 0) { a.setAttribute('data-check-idx', String(n)); n++; }
  511              }
  512              return n;
  513            })()`);
  514            const reached = new Map<number, { text: string; outline: boolean }>();
  515            for (let i = 0; i < count + 30 && reached.size < count; i++) {
  516              await p.pressTab();
  517              const info = await p.eval<{ idx: number; text: string; style: string; width: string } | null>(`(() => {
  518                const e = document.activeElement;
  519                if (!e || !e.hasAttribute('data-check-idx')) return null;
  520                const cs = getComputedStyle(e);
  521                return { idx: Number(e.getAttribute('data-check-idx')), text: (e.textContent || '').trim().slice(0, 30),
  522                         style: cs.outlineStyle, width: cs.outlineWidth };
  523              })()`);
  524              if (info && !reached.has(info.idx)) {
  525                reached.set(info.idx, {
  526                  text: info.text,
  527                  outline: info.style !== 'none' && parseFloat(info.width) >= 1,
  528                });
  529              }
  530            }
  531            const problems: string[] = [];
  532            if (count === 0) problems.push('no visible links or buttons found');
  533            if (reached.size < count) problems.push(`${count - reached.size} of ${count} controls never reached by Tab`);
  534            const noOutline = [...reached.values()].filter((r) => !r.outline).map((r) => r.text);
  535            if (noOutline.length > 0) problems.push(`no outline on: ${noOutline.slice(0, 5).join(', ')}`);
  536            return problems;
  537          }),
  538        );
  539      }
  540  
  541      // ---- AC12 pressed state
  542      await check('AC12 stage and who buttons expose aria-pressed on /', () =>
  543        withPage(real, '/', {}, async (p) => {
  544          const r = await p.eval<{ stations: string[]; segs: string[]; all: string | null }>(`({
  545            stations: [...document.querySelectorAll('.sf-station')].map(b => b.getAttribute('aria-pressed') || ''),
  546            segs: [...document.querySelectorAll('.sf-seg-btn')].map(b => b.getAttribute('aria-pressed') || ''),
  547            all: document.querySelector('.sf-seg-btn[data-who=""]')?.getAttribute('aria-pressed') ?? null,
  548          })`);
  549          const ok = (v: string): boolean => v === 'true' || v === 'false';
  550          const problems: string[] = [];
  551          if (r.stations.length !== 8) problems.push(`${r.stations.length} .sf-station buttons, expected 8`);
  552          if (r.segs.length !== 3) problems.push(`${r.segs.length} .sf-seg-btn buttons, expected 3`);
  553          if (![...r.stations, ...r.segs].every(ok)) problems.push('aria-pressed is not "true" or "false" on every button');
  554          if (r.all !== 'true') problems.push(`"All" aria-pressed is ${JSON.stringify(r.all)}`);
  555          return problems;
  556        }),
  557      );
  558  
```

### AC9: `scripts/check-ui.ts:678-740`

```ts
  678      // ---- AC9
  679      for (const route of ['/', '/work-items/002']) {
  680        await check(`AC9 hashes and dates not split at 1366px ${route}`, () =>
  681          withPage(real, route, {}, async (p) => {
  682            const offenders = await p.eval<string[]>(`(() => {
  683              const out = [];
  684              for (const el of document.querySelectorAll('code, .nowrap')) {
  685                if (el.closest('.markdown-body')) continue;
  686                if (el.getClientRects().length > 1) out.push((el.textContent || '').trim().slice(0, 40));
  687              }
  688              return out;
  689            })()`);
  690            return offenders.length === 0 ? [] : [`split across lines: ${offenders.slice(0, 8).join(', ')}`];
  691          }),
  692        );
  693      }
  694      await check('AC9 workflow revision shown as code without backticks on /work-items/002', () =>
  695        withPage(real, '/work-items/002', {}, async (p) => {
  696          const r = await p.eval<{ hasHash: boolean; ticks: number; refs: number }>(`(() => {
  697            const refs = [...document.querySelectorAll('.sf-ev-ref')];
  698            return {
  699              refs: refs.length,
  700              hasHash: refs.some(e => [...e.querySelectorAll('code')].some(c => (c.textContent || '').trim() === '74c272b')),
  701              ticks: refs.filter(e => (e.textContent || '').includes('\`')).length,
  702            };
  703          })()`);
  704          const problems: string[] = [];
  705          if (r.refs === 0) problems.push('no .sf-ev-ref elements');
  706          if (!r.hasHash) problems.push('no .sf-ev-ref has 74c272b as <code>');
  707          if (r.ticks > 0) problems.push(`${r.ticks} .sf-ev-ref element(s) show a backtick`);
  708          return problems;
  709        }),
  710      );
  711      const longNext =
  712        'rewrite the overview so that every next step, including long ones like this one, which mentions tools/dashboard/src/app/overview-page.html, wraps onto further lines instead of being clipped';
  713      for (const width of [1366, 390]) {
  714        await check(`AC9 long next step wraps without clipping at ${width}px (fixture / 907)`, () =>
  715          withPage(fixture, '/', { width }, async (p) => {
  716            const r = await p.eval<{
  717              found: boolean; text: string; sw: number; cw: number; h: number; lh: number; ellipsis: number;
  718            }>(`(() => {
  719              ${PRE}
  720              const e = document.querySelector('tr[data-id="907"] .sf-next-text');
  721              if (!e) return { found: false, text: '', sw: 0, cw: 0, h: 0, lh: 0, ellipsis: 0 };
  722              const cs = getComputedStyle(e);
  723              const lh = parseFloat(cs.lineHeight) || 1.2 * parseFloat(cs.fontSize);
  724              const cell = e.closest('td.sf-c-next');
  725              const nodes = cell ? [cell, ...cell.querySelectorAll('*')] : [e];
  726              return { found: true, text: norm(e.textContent), sw: e.scrollWidth, cw: e.clientWidth,
  727                       h: e.getBoundingClientRect().height, lh,
  728                       ellipsis: nodes.filter(n => getComputedStyle(n).textOverflow === 'ellipsis').length };
  729            })()`);
  730            if (!r.found) return ['no tr[data-id="907"] .sf-next-text'];
  731            const problems: string[] = [];
  732            if (r.text !== longNext) problems.push(`text is ${JSON.stringify(r.text)}`);
  733            if (r.sw > r.cw + 1) problems.push(`scrollWidth ${r.sw} > clientWidth ${r.cw}`);
  734            if (!(r.h >= 1.8 * r.lh)) problems.push(`height ${r.h} is under 1.8 lines (line height ${r.lh})`);
  735            if (r.ellipsis > 0) problems.push(`${r.ellipsis} element(s) use text-overflow: ellipsis`);
  736            return problems;
  737          }),
  738        );
  739      }
  740  
```

### AC7: `scripts/check-ui.ts:741-805`

```ts
  741      // ---- AC7 gate status in the overview
  742      await check('AC7 gate column headings on real /', () =>
  743        withPage(real, '/', {}, async (p) => {
  744          const names = await p.eval<string[]>(
  745            `[...document.querySelectorAll('th.sf-th-gate')].map(t => (t.textContent || '').replace(/\\s+/g, ' ').trim())`,
  746          );
  747          return JSON.stringify(names) === JSON.stringify(GATE_NAMES) ? [] : [`headings are ${JSON.stringify(names)}`];
  748        }),
  749      );
  750      await check('AC7 002 all passed and 001 spec passed, others not recorded, as links (real /)', () =>
  751        withPage(real, '/', {}, async (p) => {
  752          const r = await p.eval<Record<string, Record<string, { status: string | null; tag: string; href: string | null }>>>(`(() => {
  753            const out = {};
  754            for (const id of ['001', '002']) {
  755              out[id] = {};
  756              for (const g of ${JSON.stringify(GATE_IDS)}) {
  757                const el = document.querySelector('tr[data-id="' + id + '"] td[data-gate="' + g + '"] .sf-st');
  758                out[id][g] = el ? { status: el.getAttribute('data-status'), tag: el.tagName, href: el.getAttribute('href') } : { status: null, tag: '', href: null };
  759              }
  760            }
  761            return out;
  762          })()`);
  763          const problems: string[] = [];
  764          const expect = (id: string, g: string, status: string): void => {
  765            const c = r[id]?.[g];
  766            if (!c || c.status !== status) problems.push(`${id} ${g}: status ${c?.status ?? 'missing'}, expected ${status}`);
  767            else if (c.tag !== 'A' || c.href !== `/work-items/${id}#${g}`) {
  768              problems.push(`${id} ${g}: expected link /work-items/${id}#${g}, got ${c.tag} ${c.href}`);
  769            }
  770          };
  771          for (const g of GATE_IDS) expect('002', g, 'passed');
  772          expect('001', 'spec-review', 'passed');
  773          for (const g of ['code-review', 'verification', 'product-review']) expect('001', g, 'not-recorded');
  774          return problems;
  775        }),
  776      );
  777      await check('AC7 not-started marks are plain spans (real /)', () =>
  778        withPage(real, '/', {}, async (p) => {
  779          const tags = await p.eval<string[]>(
  780            `[...document.querySelectorAll('table .sf-st[data-status="not-started"]')].map(e => e.tagName)`,
  781          );
  782          const bad = tags.filter((t) => t !== 'SPAN');
  783          return bad.length === 0 ? [] : [`${bad.length} not-started mark(s) are ${[...new Set(bad)].join(', ')}`];
  784        }),
  785      );
  786      await check('AC7 gate status shapes differ in light mode (real /)', () =>
  787        withPage(real, '/', {}, async (p) => {
  788          const sigs = await p.eval<Record<string, string>>(`(() => { ${PRE} return dotSigs(); })()`);
  789          return sigProblems(sigs, false);
  790        }),
  791      );
  792      await check('AC7 in-progress, failed and not-started cells (order /)', () =>
  793        withPage(order, '/', {}, async (p) => {
  794          const r = await p.eval<Record<string, string | null>>(`(() => {
  795            const st = (id, g) => document.querySelector('tr[data-id="' + id + '"] td[data-gate="' + g + '"] .sf-st')?.getAttribute('data-status') ?? null;
  796            return { c903: st('903', 'code-review'), v904: st('904', 'verification'), p904: st('904', 'product-review') };
  797          })()`);
  798          const problems: string[] = [];
  799          if (r['c903'] !== 'in-progress') problems.push(`903 code-review is ${r['c903']}`);
  800          if (r['v904'] !== 'failed') problems.push(`904 verification is ${r['v904']}`);
  801          if (r['p904'] !== 'not-started') problems.push(`904 product-review is ${r['p904']}`);
  802          return problems;
  803        }),
  804      );
  805  
```

### AC17: `scripts/check-ui.ts:850-892`

```ts
  850      // ---- AC17 stage strip
  851      await check('AC17 stage strip labels and counts (real /)', () =>
  852        withPage(real, '/', {}, async (p) => {
  853          const r = await p.eval<{ labels: string[]; ns: number[]; shipped: string | null; rows: number; all: string | null }>(`(() => {
  854            const n = (e) => (e?.textContent || '').replace(/\\s+/g, ' ').trim();
  855            return {
  856              labels: [...document.querySelectorAll('.sf-station .sf-station-label')].map(n),
  857              ns: [...document.querySelectorAll('.sf-station .sf-station-n')].map(e => Number(n(e))),
  858              shipped: n(document.querySelector('[data-station="shipped"] .sf-station-n')) || null,
  859              rows: document.querySelectorAll('tbody tr[data-id]').length,
  860              all: n(document.querySelector('.sf-seg-btn[data-who=""] .sf-seg-n')) || null,
  861            };
  862          })()`);
  863          const want = ['Specification', 'Spec review', 'Implementation', 'Code review', 'Verification', 'Product review', 'Ship', 'Shipped'];
  864          const problems: string[] = [];
  865          if (JSON.stringify(r.labels) !== JSON.stringify(want)) problems.push(`labels are ${JSON.stringify(r.labels)}`);
  866          if (r.shipped !== '3') problems.push(`shipped count is ${r.shipped}, expected 3`);
  867          const sum = r.ns.reduce((a, b) => a + b, 0);
  868          if (sum !== r.rows) problems.push(`station counts sum to ${sum}, rows are ${r.rows}`);
  869          if (String(r.rows) !== r.all) problems.push(`All count is ${r.all}, rows are ${r.rows}`);
  870          return problems;
  871        }),
  872      );
  873      await check('AC17 "on you" counts per station (order /)', () =>
  874        withPage(order, '/', {}, async (p) => {
  875          const r = await p.eval<Record<string, string | null>>(`(() => {
  876            const out = {};
  877            for (const s of document.querySelectorAll('.sf-station')) {
  878              const w = s.querySelector('.sf-who');
  879              out[s.getAttribute('data-station') || ''] = w ? (w.textContent || '').replace(/\\s+/g, ' ').trim() : null;
  880            }
  881            return out;
  882          })()`);
  883          const problems: string[] = [];
  884          for (const [station, text] of Object.entries(r)) {
  885            const want = station === 'verification' || station === 'spec-review' ? '1 on you' : null;
  886            if (text !== want) problems.push(`${station}: ${JSON.stringify(text)}, expected ${JSON.stringify(want)}`);
  887          }
  888          if (Object.keys(r).length !== 8) problems.push(`${Object.keys(r).length} stations`);
  889          return problems;
  890        }),
  891      );
  892  
```

### AC18: `scripts/check-ui.ts:893-961`

```ts
  893      // ---- AC18 filters
  894      await check('AC18 shipped filter toggles on and off (real /)', () =>
  895        withPage(real, '/', {}, async (p) => {
  896          const problems: string[] = [];
  897          const total = (await idsOf(p)).length;
  898          if (!(await p.click('[data-station="shipped"]'))) return ['no [data-station="shipped"]'];
  899          await waitUrl(p, '/?stage=shipped');
  900          const ids = await idsOf(p);
  901          if (!sameSet(ids, ['001', '002', '003'])) problems.push(`rows with shipped filter: ${ids.join(',')}`);
  902          const pressed = await p.eval<string | null>(`document.querySelector('[data-station="shipped"]')?.getAttribute('aria-pressed') ?? null`);
  903          if (pressed !== 'true') problems.push(`shipped aria-pressed is ${pressed}`);
  904          if (!(await p.eval<boolean>(`!!document.querySelector('.sf-clear')`))) problems.push('no .sf-clear while filtered');
  905          await p.click('[data-station="shipped"]');
  906          await waitUrl(p, '/');
  907          const after = (await idsOf(p)).length;
  908          if (after !== total) problems.push(`after toggling off ${after} rows, expected ${total}`);
  909          return problems;
  910        }),
  911      );
  912      await check('AC18 shipped plus waiting-on-you shows the empty note, Clear filters resets (real /)', () =>
  913        withPage(real, '/', {}, async (p) => {
  914          const problems: string[] = [];
  915          await p.click('[data-station="shipped"]');
  916          await waitUrl(p, '/?stage=shipped');
  917          if (!(await p.click('[data-who="you"]'))) return ['no [data-who="you"]'];
  918          await waitUrl(p, '/?stage=shipped&who=you');
  919          const note = await textOf(p, '#no-rows');
  920          if (note !== 'No items match these filters.') problems.push(`#no-rows text is ${JSON.stringify(note)}`);
  921          if (!(await p.click('.sf-clear'))) return [...problems, 'no .sf-clear'];
  922          await waitUrl(p, '/');
  923          return problems;
  924        }),
  925      );
  926      await check('AC18 filter survives a reload (real /?stage=shipped)', () =>
  927        withPage(real, '/?stage=shipped', {}, async (p) => {
  928          await p.reload();
  929          const problems: string[] = [];
  930          const ids = await idsOf(p);
  931          if (!sameSet(ids, ['001', '002', '003'])) problems.push(`rows after reload: ${ids.join(',')}`);
  932          const pressed = await p.eval<string | null>(`document.querySelector('[data-station="shipped"]')?.getAttribute('aria-pressed') ?? null`);
  933          if (pressed !== 'true') problems.push(`shipped aria-pressed is ${pressed}`);
  934          return problems;
  935        }),
  936      );
  937      await check('AC18 browser Back restores the previous filter (real /)', () =>
  938        withPage(real, '/', {}, async (p) => {
  939          await p.click('[data-station="shipped"]');
  940          await waitUrl(p, '/?stage=shipped');
  941          await p.click('[data-station="shipped"]');
  942          await waitUrl(p, '/');
  943          await p.eval('history.back()');
  944          await waitUrl(p, '/?stage=shipped');
  945          const ids = await idsOf(p);
  946          return sameSet(ids, ['001', '002', '003']) ? [] : [`rows after Back: ${ids.join(',')}`];
  947        }),
  948      );
  949      await check('AC18 With Claude filter lists only 907 (fixture /)', () =>
  950        withPage(fixture, '/', {}, async (p) => {
  951          const problems: string[] = [];
  952          const n = await textOf(p, '[data-who="claude"] .sf-seg-n');
  953          if (n !== '1') problems.push(`With Claude count is ${n}`);
  954          if (!(await p.click('[data-who="claude"]'))) return [...problems, 'no [data-who="claude"]'];
  955          await waitUrl(p, '/?who=claude');
  956          const ids = await idsOf(p);
  957          if (!sameSet(ids, ['907'])) problems.push(`rows: ${ids.join(',')}`);
  958          return problems;
  959        }),
  960      );
  961  
```

### AC20: `scripts/check-ui.ts:1013-1037`

```ts
 1013      // ---- AC20 waits
 1014      await check('AC20 waits and late colouring (order /)', () =>
 1015        withPage(order, '/', {}, async (p) => {
 1016          const r = await p.eval<Record<string, { text: string; late: boolean; color: string } | null>>(`(() => {
 1017            const out = {};
 1018            for (const id of ['901', '902', '903']) {
 1019              const w = document.querySelector('tr[data-id="' + id + '"] td.sf-c-next .sf-wait');
 1020              out[id] = w ? { text: (w.textContent || '').replace(/\\s+/g, ' ').trim(), late: w.classList.contains('is-late'), color: getComputedStyle(w).color } : null;
 1021            }
 1022            return out;
 1023          })()`);
 1024          const summary = await textOf(p, '#summary');
 1025          const problems: string[] = [];
 1026          const want: Array<[string, string, boolean]> = [['901', 'waiting 3 d', true], ['902', 'waiting today', false], ['903', 'for 1 d', false]];
 1027          for (const [id, text, late] of want) {
 1028            const w = r[id];
 1029            if (!w) problems.push(`${id}: no .sf-wait`);
 1030            else if (w.text !== text || w.late !== late) problems.push(`${id}: ${JSON.stringify(w.text)} late=${w.late}, expected ${JSON.stringify(text)} late=${late}`);
 1031          }
 1032          if (r['901'] && r['902'] && r['901'].color === r['902'].color) problems.push(`901 and 902 waits share colour ${r['901'].color}`);
 1033          if (!summary || !summary.includes('Longest wait: 901')) problems.push(`#summary is ${JSON.stringify(summary)}`);
 1034          return problems;
 1035        }),
 1036      );
 1037  
```

### AC21: `scripts/check-ui.ts:1038-1113`

```ts
 1038      // ---- AC21 evidence page
 1039      await check('AC21 header and links of /work-items/002 (real)', () =>
 1040        withPage(real, '/work-items/002', {}, async (p) => {
 1041          const r = await p.eval<{ meta: string; h1: string; next: string; status: boolean }>(`(() => { ${PRE}
 1042            return { meta: norm(document.querySelector('.sf-item-meta')?.textContent), h1: norm(document.querySelector('h1')?.textContent),
 1043                     next: norm(document.querySelector('.sf-item-next')?.textContent),
 1044                     status: !!document.querySelector('a[href="/view/002/status.md"]') };
 1045          })()`);
 1046          const problems: string[] = [];
 1047          if (!r.meta.includes('002') || !r.meta.includes('Stage: Shipped')) problems.push(`meta is ${JSON.stringify(r.meta)}`);
 1048          if (!r.h1.includes('Gate feedback recorded on the work item, linked to commits')) problems.push(`h1 is ${JSON.stringify(r.h1)}`);
 1049          if (!r.next.includes('requester. Use /gate at real code-review')) problems.push(`next step is ${JSON.stringify(r.next)}`);
 1050          if (!r.status) problems.push('no a[href="/view/002/status.md"]');
 1051          return problems;
 1052        }),
 1053      );
 1054      await check('AC21 gate cards of /work-items/002 (real)', () =>
 1055        withPage(real, '/work-items/002', {}, async (p) => {
 1056          const r = await p.eval<Array<{ id: string; passed: boolean; what: string }>>(`(() => { ${PRE}
 1057            return [...document.querySelectorAll('article.sf-gate')].slice(0, 4).map(a => ({
 1058              id: a.id, passed: !!a.querySelector('.sf-st[data-status="passed"]'), what: norm(a.querySelector('.sf-gate-what')?.textContent) }));
 1059          })()`);
 1060          const problems: string[] = [];
 1061          if (JSON.stringify(r.map((c) => c.id)) !== JSON.stringify(GATE_IDS)) problems.push(`card ids are ${r.map((c) => c.id).join(',')}`);
 1062          for (const c of r) {
 1063            if (!c.passed) problems.push(`${c.id} is not passed`);
 1064            const q = GATE_QUESTION[c.id as keyof typeof GATE_QUESTION];
 1065            if (c.what !== q.replace(/\s+/g, ' ').trim()) problems.push(`${c.id} question is ${JSON.stringify(c.what)}`);
 1066          }
 1067          return problems;
 1068        }),
 1069      );
 1070      await check('AC21 verification card entries of /work-items/002 (real)', () =>
 1071        withPage(real, '/work-items/002', {}, async (p) => {
 1072          const r = await p.eval<{ ev: number; dec: Array<{ title: string; href: string | null; ref: string }> }>(`(() => { ${PRE}
 1073            const card = document.getElementById('verification');
 1074            return { ev: card ? card.querySelectorAll('li[data-kind="evidence"]').length : -1,
 1075                     dec: card ? [...card.querySelectorAll('li[data-kind="decision"]')].map(li => ({
 1076                       title: norm(li.querySelector('.sf-ev-title')?.textContent), href: li.querySelector('a.sf-ev-title')?.getAttribute('href') ?? null,
 1077                       ref: norm(li.querySelector('.sf-ev-ref')?.textContent) })) : [] };
 1078          })()`);
 1079          const want = [
 1080            { title: 'Round 1: changes requested', href: '/view/002/feedback/verification-74c272b.md', ref: '74c272b' },
 1081            { title: 'Round 1: approved', href: '/view/002/feedback/verification-b1b5c98.md', ref: 'b1b5c98' },
 1082          ];
 1083          const problems: string[] = [];
 1084          if (r.ev !== 4) problems.push(`${r.ev} evidence entries, expected 4`);
 1085          if (JSON.stringify(r.dec) !== JSON.stringify(want)) problems.push(`decisions are ${JSON.stringify(r.dec)}`);
 1086          return problems;
 1087        }),
 1088      );
 1089      await check('AC21 other stages and history of /work-items/002 (real)', () =>
 1090        withPage(real, '/work-items/002', {}, async (p) => {
 1091          const r = await p.eval<{ stages: string[]; history: number }>(`({
 1092            stages: [...document.querySelectorAll('#other-stages section[data-stage]')].map(s => s.getAttribute('data-stage') || ''),
 1093            history: document.querySelectorAll('ol.sf-history > li').length,
 1094          })`);
 1095          const problems: string[] = [];
 1096          if (JSON.stringify(r.stages) !== JSON.stringify(['1', '2', '3', '5', '9'])) problems.push(`stage groups ${JSON.stringify(r.stages)}`);
 1097          if (r.history !== 15) problems.push(`${r.history} history lines, expected 15`);
 1098          return problems;
 1099        }),
 1100      );
 1101      await check('AC21 code review card of /work-items/001 is Not recorded with 2 evidence entries (real)', () =>
 1102        withPage(real, '/work-items/001', {}, async (p) => {
 1103          const r = await p.eval<{ notRecorded: boolean; ev: number }>(`(() => {
 1104            const c = document.getElementById('code-review');
 1105            return { notRecorded: !!c?.querySelector('.sf-st[data-status="not-recorded"]'), ev: c ? c.querySelectorAll('li[data-kind="evidence"]').length : -1 };
 1106          })()`);
 1107          const problems: string[] = [];
 1108          if (!r.notRecorded) problems.push('no .sf-st[data-status=not-recorded] in #code-review');
 1109          if (r.ev !== 2) problems.push(`${r.ev} evidence entries, expected 2`);
 1110          return problems;
 1111        }),
 1112      );
 1113  
```

### AC22: `scripts/check-ui.ts:1114-1126`

```ts
 1114      // ---- AC22 order and summary
 1115      await check('AC22 urgency order and summary sentence (order /)', () =>
 1116        withPage(order, '/', {}, async (p) => {
 1117          const ids = await idsOf(p);
 1118          const summary = await textOf(p, '#summary');
 1119          const problems: string[] = [];
 1120          if (JSON.stringify(ids) !== JSON.stringify(['901', '902', '903', '904', '905'])) problems.push(`row order ${ids.join(',')}`);
 1121          const want = 'Waiting on you: 2 of 4 open items. Longest wait: 901 in Verification, 3 d.';
 1122          if (summary !== want) problems.push(`summary is ${JSON.stringify(summary)}`);
 1123          return problems;
 1124        }),
 1125      );
 1126  
```

## Notes
- `npm run check:ui` rebuilt dist with the same file names and sizes as step 3 (main-DYUWPLEL.js 391.50 kB, styles-G2DRDK7Y.css 13.57 kB) and printed 66 check lines: 65 PASS, 1 FAIL (AC9 on `/`, text "npm start --prefix tools/dashboard" reported split across lines; this is 004's own next-step code span in the real records). Exit code 1.
- The check script's fixture and order servers use a fixed clock `new Date(2026, 11, 10, 12, 0)` (10 December 2026 local), not today's date; the "real" server reads the clone's records with the real clock.
- My own step-6 probe matched only 7-hex-character and YYYY-MM-DD strings, so it did not test this code span.
