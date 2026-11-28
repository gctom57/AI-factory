# Step 10: Browser check script

The step-3 server (PID 31244) was still listening on 127.0.0.1:8765 during this run. cwd = clone root.

```
$ netstat -ano | grep "127.0.0.1:8765" | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       31244
exit code: 0
```

```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c chrome.exe
31
exit code: 0
```

```
$ npm run check:ui --prefix tools/dashboard

> dashboard@0.0.0 check:ui
> npm run build && node --disable-warning=ExperimentalWarning scripts/check-ui.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

❯ Building...
✔ Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-5IJQCOJB.js    | main          | 523.17 kB |               141.18 kB
styles-3AN7ZIAV.css | styles        |  14.18 kB |                 2.64 kB

                    | Initial total | 537.35 kB |               143.82 kB

Application bundle generation complete. [2.550 seconds] - 2026-11-28T12:52:42.003Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\tools\dashboard\dist\dashboard

PASS AC12 axe WCAG 2.2 AA / (light)
PASS AC12 axe WCAG 2.2 AA /work-items/002 (light)
PASS AC12 axe WCAG 2.2 AA /view/002/verification/round-2/report.md (light)
PASS AC12 axe WCAG 2.2 AA / (dark)
PASS AC12 axe WCAG 2.2 AA /work-items/002 (dark)
PASS AC12 axe WCAG 2.2 AA /view/002/verification/round-2/report.md (dark)
PASS AC12 Tab reaches every link with a visible outline /
PASS AC12 Tab reaches every link with a visible outline /work-items/002
PASS AC12 Tab reaches every link with a visible outline /view/002/verification/round-2/report.md
PASS AC10 dark background and light text /
PASS AC10 dark background and light text /work-items/002
PASS AC10 dark background and light text /view/002/verification/round-2/report.md
PASS AC10 chips distinguishable in dark mode on /
PASS AC11 no horizontal page scroll at 390px /
PASS AC11 no horizontal page scroll at 390px /work-items/002
PASS AC11 no horizontal page scroll at 390px /view/002/status.md
PASS AC9 hashes and dates not split at 1366px /
PASS AC9 hashes and dates not split at 1366px /work-items/002
PASS AC9 inline code shown without backticks on /work-items/002
PASS AC7 decision chips on / (002 verification approved, 001 code review grey)
PASS AC7 changes-requested chip on /work-items/002
PASS AC8 001 evidence cell links to /work-items/001#evidence
PASS AC8 /work-items/001#evidence opens with Evidence at the top
PASS AC2 001 evidence links idea.md#triage to /view
PASS AC2 /view/001/idea.md#triage opens with Triage at the top
PASS AC1 report.md rendered as HTML
PASS AC3 clicking a link in status.md opens the report in /view
PASS AC3 link outside docs/work-items shows as plain text (fixture)
PASS AC4 Raw link returns the same bytes as the file on disk
PASS AC5 unsafe.md shows script and img as text (fixture)
PASS AC6 run-A/02-test.log shown unchanged in pre.text-file
PASS AC13 requests go only to 127.0.0.1
32 passed, 0 failed
exit code: 0
```

```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c chrome.exe
31
exit code: 0
```

```
$ git status --porcelain
exit code: 0
```

## Assertion code quoted from check-ui.ts (verbatim, with line numbers)

Context: the script does not use the step-3 server on 8765. It starts its own servers on random ports (real work items and a temp-folder fixture folder) and its own headless Chrome:

### Servers and Chrome — `tools/dashboard/scripts/check-ui.ts` lines 279,281

```ts
   279	function listen(options: { workItemsDir: string }): Promise<http.Server> {
   280	  return startServer(createApp({ workItemsDir: options.workItemsDir, appDir }), 0);
   281	}
```

### Servers and Chrome (cont.) — `tools/dashboard/scripts/check-ui.ts` lines 338,365

```ts
   338	    realServer = await listen({ workItemsDir });
   339	    fixtureServer = await listen({ workItemsDir: fixtureItems });
   340	    const real = `http://127.0.0.1:${(realServer.address() as AddressInfo).port}`;
   341	    const fixture = `http://127.0.0.1:${(fixtureServer.address() as AddressInfo).port}`;
   342	
   343	    const profile = path.join(tmp, 'profile');
   344	    chrome = spawn(
   345	      findChrome(),
   346	      [
   347	        '--headless=new',
   348	        '--remote-debugging-port=0',
   349	        '--remote-allow-origins=*',
   350	        `--user-data-dir=${profile}`,
   351	        '--no-first-run',
   352	        '--no-default-browser-check',
   353	        '--disable-extensions',
   354	        '--disable-background-networking',
   355	        '--disable-component-update',
   356	        '--disable-sync',
   357	        'about:blank',
   358	      ],
   359	      { stdio: 'ignore' },
   360	    );
   361	    chrome.once('exit', () => {
   362	      chromeExited.done = true;
   363	    });
   364	    const { port, browserPath } = await waitForDevToolsPort(profile);
   365	    cdp = await Cdp.connect(`ws://127.0.0.1:${port}${browserPath}`);
```

### Page setup: viewport width and colour scheme emulation (used by all checks below) — `tools/dashboard/scripts/check-ui.ts` lines 135,166

```ts
   135	  static async open(cdp: Cdp, width: number, scheme: Scheme): Promise<Page> {
   136	    const { targetId } = await cdp.send<{ targetId: string }>('Target.createTarget', { url: 'about:blank' });
   137	    const { sessionId } = await cdp.send<{ sessionId: string }>('Target.attachToTarget', {
   138	      targetId,
   139	      flatten: true,
   140	    });
   141	    const page = new Page(cdp, sessionId, targetId);
   142	    cdp.on(sessionId, (method, params) => {
   143	      if (method === 'Network.requestWillBeSent') {
   144	        const req = params['request'] as { url?: string } | undefined;
   145	        if (req?.url) page.requests.push(req.url);
   146	      } else if (method === 'Page.javascriptDialogOpening') {
   147	        page.dialogs.push(String(params['message'] ?? ''));
   148	        cdp.send('Page.handleJavaScriptDialog', { accept: false }, sessionId).catch(() => undefined);
   149	      }
   150	    });
   151	    await cdp.send('Page.enable', {}, sessionId);
   152	    await cdp.send('Runtime.enable', {}, sessionId);
   153	    await cdp.send('Network.enable', {}, sessionId);
   154	    await cdp.send(
   155	      'Emulation.setDeviceMetricsOverride',
   156	      { width, height: 900, deviceScaleFactor: 1, mobile: false },
   157	      sessionId,
   158	    );
   159	    await cdp.send(
   160	      'Emulation.setEmulatedMedia',
   161	      { features: [{ name: 'prefers-color-scheme', value: scheme }] },
   162	      sessionId,
   163	    );
   164	    await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId);
   165	    return page;
   166	  }
```

### Page navigation wait — `tools/dashboard/scripts/check-ui.ts` lines 196,201

```ts
   196	  /** Navigates, waits for the page's data-ready marker, then lets the post-render scroll settle. */
   197	  async goto(url: string): Promise<void> {
   198	    await this.cdp.send('Page.navigate', { url }, this.sessionId);
   199	    await this.waitFor("document.querySelector('[data-ready]')", `[data-ready] on ${url}`);
   200	    await sleep(300);
   201	  }
```

### Result recording — `tools/dashboard/scripts/check-ui.ts` lines 224,238

```ts
   224	async function check(label: string, fn: () => Promise<string[]>): Promise<void> {
   225	  let problems: string[];
   226	  try {
   227	    problems = await fn();
   228	  } catch (err) {
   229	    problems = [`error: ${(err as Error).message}`];
   230	  }
   231	  if (problems.length === 0) {
   232	    passed++;
   233	    console.log(`PASS ${label}`);
   234	  } else {
   235	    failed++;
   236	    console.log(`FAIL ${label}: ${problems.join(' | ')}`);
   237	  }
   238	}
```

### AC11 (390px) — `tools/dashboard/scripts/check-ui.ts` lines 487,497

```ts
   487	    // ---- AC11 narrow window
   488	    for (const route of ['/', '/work-items/002', '/view/002/status.md']) {
   489	      await check(`AC11 no horizontal page scroll at 390px ${route}`, () =>
   490	        withPage(real, route, { width: 390 }, async (p) => {
   491	          const r = await p.eval<{ sw: number; cw: number }>(
   492	            `({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })`,
   493	          );
   494	          return r.sw <= r.cw ? [] : [`scrollWidth ${r.sw} > clientWidth ${r.cw}`];
   495	        }),
   496	      );
   497	    }
```

### AC12 axe (rule tags) — `tools/dashboard/scripts/check-ui.ts` lines 391,405

```ts
   391	    // ---- AC12 axe
   392	    for (const scheme of ['light', 'dark'] as const) {
   393	      for (const route of threePages) {
   394	        await check(`AC12 axe WCAG 2.2 AA ${route} (${scheme})`, () =>
   395	          withPage(real, route, { scheme }, async (p) => {
   396	            await p.eval(axeSource);
   397	            const violations = await p.eval<Array<{ id: string; impact: string; nodes: string[] }>>(
   398	              `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] } })
   399	                 .then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 5).map(n => n.target.join(' ')) })))`,
   400	            );
   401	            return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.join('; ')}`);
   402	          }),
   403	        );
   404	      }
   405	    }
```

### AC12 focus (Tab and outline) — `tools/dashboard/scripts/check-ui.ts` lines 407,443

```ts
   407	    // ---- AC12 focus
   408	    for (const route of threePages) {
   409	      await check(`AC12 Tab reaches every link with a visible outline ${route}`, () =>
   410	        withPage(real, route, {}, async (p) => {
   411	          const count = await p.eval<number>(`(() => {
   412	            let n = 0;
   413	            for (const a of document.querySelectorAll('a[href]')) {
   414	              if (a.getClientRects().length > 0) { a.setAttribute('data-check-idx', String(n)); n++; }
   415	            }
   416	            return n;
   417	          })()`);
   418	          const reached = new Map<number, { text: string; outline: boolean }>();
   419	          for (let i = 0; i < count + 30 && reached.size < count; i++) {
   420	            await p.pressTab();
   421	            const info = await p.eval<{ idx: number; text: string; style: string; width: string } | null>(`(() => {
   422	              const e = document.activeElement;
   423	              if (!e || e.tagName !== 'A' || !e.hasAttribute('data-check-idx')) return null;
   424	              const cs = getComputedStyle(e);
   425	              return { idx: Number(e.getAttribute('data-check-idx')), text: (e.textContent || '').trim().slice(0, 30),
   426	                       style: cs.outlineStyle, width: cs.outlineWidth };
   427	            })()`);
   428	            if (info && !reached.has(info.idx)) {
   429	              reached.set(info.idx, {
   430	                text: info.text,
   431	                outline: info.style !== 'none' && parseFloat(info.width) >= 1,
   432	              });
   433	            }
   434	          }
   435	          const problems: string[] = [];
   436	          if (count === 0) problems.push('no visible links found');
   437	          if (reached.size < count) problems.push(`${count - reached.size} of ${count} links never reached by Tab`);
   438	          const noOutline = [...reached.values()].filter((r) => !r.outline).map((r) => r.text);
   439	          if (noOutline.length > 0) problems.push(`no outline on: ${noOutline.slice(0, 5).join(', ')}`);
   440	          return problems;
   441	        }),
   442	      );
   443	    }
```

### AC10 dark mode — `tools/dashboard/scripts/check-ui.ts` lines 301,309

```ts
   301	// Page-side helper: relative luminance of any CSS colour, via a canvas.
   302	const luminanceFn = `function __lum(c) {
   303	  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
   304	  const x = cv.getContext('2d', { willReadFrequently: true });
   305	  x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1);
   306	  const d = x.getImageData(0, 0, 1, 1).data;
   307	  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
   308	  return { l: 0.2126 * lin(d[0]) + 0.7152 * lin(d[1]) + 0.0722 * lin(d[2]), a: d[3] };
   309	}`;
```

### AC10 dark mode (cont.) — `tools/dashboard/scripts/check-ui.ts` lines 445,485

```ts
   445	    // ---- AC10 dark mode
   446	    for (const route of threePages) {
   447	      await check(`AC10 dark background and light text ${route}`, () =>
   448	        withPage(real, route, { scheme: 'dark' }, async (p) => {
   449	          const r = await p.eval<{ bg: number; fg: number; bgRaw: string; fgRaw: string }>(`(() => {
   450	            ${luminanceFn}
   451	            const cs = getComputedStyle(document.body);
   452	            let bgRaw = cs.backgroundColor, bg = __lum(bgRaw);
   453	            if (bg.a === 0) { bgRaw = getComputedStyle(document.documentElement).backgroundColor; bg = __lum(bgRaw); }
   454	            return { bg: bg.a === 0 ? 1 : bg.l, fg: __lum(cs.color).l, bgRaw, fgRaw: cs.color };
   455	          })()`);
   456	          const problems: string[] = [];
   457	          if (!(r.bg < 0.2)) problems.push(`background ${r.bgRaw} luminance ${r.bg.toFixed(3)} is not < 0.2`);
   458	          if (!(r.fg > 0.6)) problems.push(`text ${r.fgRaw} luminance ${r.fg.toFixed(3)} is not > 0.6`);
   459	          return problems;
   460	        }),
   461	      );
   462	    }
   463	    await check('AC10 chips distinguishable in dark mode on /', () =>
   464	      withPage(real, '/', { scheme: 'dark' }, async (p) => {
   465	        const byTone = await p.eval<Record<string, string>>(`(() => {
   466	          const out = {};
   467	          for (const c of document.querySelectorAll('.decision-chip')) {
   468	            const t = c.getAttribute('data-tone') || '';
   469	            if (!(t in out)) out[t] = getComputedStyle(c).backgroundColor;
   470	          }
   471	          return out;
   472	        })()`);
   473	        const tones = Object.keys(byTone);
   474	        const problems: string[] = [];
   475	        if (tones.length < 2) problems.push(`only tones present: ${tones.join(', ') || 'none'}`);
   476	        for (let i = 0; i < tones.length; i++) {
   477	          for (let j = i + 1; j < tones.length; j++) {
   478	            if (byTone[tones[i] as string] === byTone[tones[j] as string]) {
   479	              problems.push(`${tones[i]} and ${tones[j]} share ${byTone[tones[i] as string]}`);
   480	            }
   481	          }
   482	        }
   483	        return problems;
   484	      }),
   485	    );
```

### AC9 wrapping and backticks — `tools/dashboard/scripts/check-ui.ts` lines 499,529

```ts
   499	    // ---- AC9
   500	    for (const route of ['/', '/work-items/002']) {
   501	      await check(`AC9 hashes and dates not split at 1366px ${route}`, () =>
   502	        withPage(real, route, {}, async (p) => {
   503	          const offenders = await p.eval<string[]>(`(() => {
   504	            const out = [];
   505	            for (const el of document.querySelectorAll('code, .nowrap')) {
   506	              if (el.closest('.markdown-body')) continue;
   507	              if (el.getClientRects().length > 1) out.push((el.textContent || '').trim().slice(0, 40));
   508	            }
   509	            return out;
   510	          })()`);
   511	          return offenders.length === 0 ? [] : [`split across lines: ${offenders.slice(0, 8).join(', ')}`];
   512	        }),
   513	      );
   514	    }
   515	    await check('AC9 inline code shown without backticks on /work-items/002', () =>
   516	      withPage(real, '/work-items/002', {}, async (p) => {
   517	        const r = await p.eval<{ hasHash: boolean; ticks: number }>(`(() => {
   518	          const cells = [...document.querySelectorAll('td.mat-column-workflowRevision')];
   519	          return {
   520	            hasHash: cells.some(td => [...td.querySelectorAll('code')].some(c => (c.textContent || '').trim() === '74c272b')),
   521	            ticks: cells.filter(td => (td.textContent || '').includes('\`')).length,
   522	          };
   523	        })()`);
   524	        const problems: string[] = [];
   525	        if (!r.hasHash) problems.push('no workflow revision cell has 74c272b as <code>');
   526	        if (r.ticks > 0) problems.push(`${r.ticks} cell(s) show a backtick`);
   527	        return problems;
   528	      }),
   529	    );
```

### AC13 hosts (requests collected in withPage, lines 368-385) — `tools/dashboard/scripts/check-ui.ts` lines 368,385

```ts
   368	    const allRealRequests: string[] = [];
   369	
   370	    /** Opens a page, loads it, runs fn, and always closes the page. */
   371	    async function withPage<T>(
   372	      base: string,
   373	      route: string,
   374	      opts: { width?: number; scheme?: Scheme; track?: boolean },
   375	      fn: (p: Page) => Promise<T>,
   376	    ): Promise<T> {
   377	      const page = await Page.open(browser, opts.width ?? 1366, opts.scheme ?? 'light');
   378	      try {
   379	        await page.goto(base + route);
   380	        return await fn(page);
   381	      } finally {
   382	        if (opts.track !== false) allRealRequests.push(...page.requests);
   383	        await page.close();
   384	      }
   385	    }
```

### AC13 hosts (cont.) — `tools/dashboard/scripts/check-ui.ts` lines 692,708

```ts
   692	    // ---- AC13 (needs all real-server loads above)
   693	    await check('AC13 requests go only to 127.0.0.1', async () => {
   694	      const ignored = new Set(['data:', 'blob:', 'about:', 'chrome:', 'devtools:']);
   695	      const bad = new Set<string>();
   696	      for (const u of allRealRequests) {
   697	        let url: URL;
   698	        try {
   699	          url = new URL(u);
   700	        } catch {
   701	          bad.add(u);
   702	          continue;
   703	        }
   704	        if (ignored.has(url.protocol)) continue;
   705	        if (url.hostname !== '127.0.0.1') bad.add(u);
   706	      }
   707	      return bad.size === 0 ? [] : [`non-local: ${[...bad].slice(0, 5).join(', ')}`];
   708	    });
```

