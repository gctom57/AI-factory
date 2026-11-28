# Work item 004: Verification report

> Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.

- **Verifier:** claude-opus-5-5, an independent checker subagent. It took no part in the spec, the implementation or the run, and it worked read-only: file reads and read-only git commands.
- **Date:** 2026-11-28
- **Candidate:** `c8605d710ed68e32da5fa8429cc90afe098dc1db` ("Work item 004: implement dashboard UX/UI refresh") on `feature/004-dashboard-ux-refresh`, 39 files under `tools/dashboard/`. Code review approved it in round 1: `docs/work-items/004/feedback/code-review-c8605d7.md`, `Outcome: approved`.
- **Approved spec:** `docs/work-items/004/spec-v1.md`. `git hash-object` on the working-tree file gives `2c75bf00645c63a11cb5e886f102c67f62e52f2e`, and `git ls-tree c8605d7` gives the same blob. Both match the Approval table in `status.md`. That approval accepts all proposed defaults, including (a) Angular Material + CDK and (a) presentation only, with no sorting or filtering.
- **Code unchanged after the candidate:** yes. HEAD is `c8605d7`. `git diff --stat c8605d7 HEAD -- tools/` is empty, and so is `git status --porcelain -- tools/`. The only uncommitted changes in the requester's copy are workflow records: `docs/work-items/004/status.md` (modified) and `docs/work-items/004/feedback/` (untracked).

## 1. Integrity

- **Environment** ([run-A/00-environment.md](run-A/00-environment.md)):
  - The run used a fresh clone of the requester's repository, detached at `c8605d710ed68e32da5fa8429cc90afe098dc1db`. `git status --porcelain` printed nothing.
  - Node `v24.21.0`, npm `11.19.0`, `core.autocrlf` = `true`. Port 8765 was free before the start.
  - The `ls-tree` of `tools/dashboard` lists the candidate's new files: `shared/markdown.ts`, `shared/links.ts`, `shared/presentation.ts`, `src/app/file-view-page.*`, `scripts/check-ui.ts` and the `fixtures/render/` files.
- **Install** ([run-A/01-install.md](run-A/01-install.md)):
  - `npm ci`: `added 333 packages`, `found 0 vulnerabilities`.
  - `git status --porcelain` afterwards was empty.
  - npm 11.19 warned about 4 install scripts not covered by `allowScripts`. 003 had the same warning, and the build was unaffected.
- **The run tested the clone's server.**
  - The step 3 server was PID 31244, listening on `127.0.0.1:8765` ([run-A/03-start.md](run-A/03-start.md)). Its build log has no warnings.
  - `/files/` bodies match the clone's files byte for byte ([run-A/05-http-matrix.md](run-A/05-http-matrix.md)).
  - The fixture work item 900 (step 7) and the stage edit to 001 (step 8) were made in the clone and showed up in the API.
  - Killing 31244 made the address stop answering ([run-A/14-offline-start.md](run-A/14-offline-start.md)).
  - The requester's repository was only read, by `git clone`.
- **Data at the candidate.** At `c8605d7` the committed records are 001–003 at `10. Monitor` and 004 at `5. Implementation`, so the run shows 4 rows. The spec's example states (004 at `4. Spec review`) are out of date. Criteria were judged by their rules against this data.
- **Executor slips, weighed:**
  - **Trial overview DOM regenerated.** The recorded dump comes from the logged command.
  - **Two step 7 `count-in-article` commands first run with arguments swapped (ENOENT).** They were re-run correctly, and both whole-page greps were also recorded.
  - **Extra CDP dialog and console check added in step 7.** It strengthens AC5.
  - **Step 11 script extended, and the `status.md` narrow screenshot overwritten.** The second run used the same settings and reports identical metrics.
  - **Chrome command lines couldn't be listed in step 15.** The script reports every Chrome it started as gone after `Browser.close`, and the throwaway profiles were deleted. This matters for machine hygiene only, not for any verdict.
  - **grep and `ls` exit codes 1 and 2, and background wrappers exiting 1 after `taskkill`.** All are annotated in place.
  - **`--dump-dom` writes `\r\n` on Windows.** This is explained in `06-dom.md` and handled by the `/\r+\n/` normalisation.

  None of these changes a verdict.
- **Limits on representativeness:**
  - **Network:** restricted with proxy variables pointing to `127.0.0.1:9` plus `npm_config_offline=true`. It was not physically disconnected.
  - **Stopping:** servers were stopped with `taskkill /F`, not Ctrl+C.
  - **Browser:** headless Chrome 158 only (`--dump-dom`, `--screenshot`, CDP). There was no interactive session, so no real mouse clicks or back button, and dark mode was emulated (`--force-dark-mode`, `prefers-color-scheme` emulation) rather than set in Windows.
  - **AC12 (axe):** the run has no independent axe check. Its only evidence is `npm run check:ui` from the candidate. I judged it by the assertion code quoted in [run-A/10-check-ui.md](run-A/10-check-ui.md), which I also read at the commit.

## 2. Results by criterion

| # | Criterion | Verdict | Evidence |
|---|---|---|---|
| 1 | Rendered Markdown | PASS | **Independent (step 6):**<ul><li>The details DOM for 002 links `/view/002/verification/round-2/report.md` ([run-A/06-dom.md](run-A/06-dom.md), hrefs of `/work-items/002`).</li><li>Inside `<article class="markdown-body">` the rendered report has 1 `h1` ("Work item 002: Verification report, round 2"), 8 `h2`, 3 `table` with `thead` and 11 `th`, 118 `code` and 1 `blockquote`.</li><li>The article text contains neither `\|---\|` nor `**`.</li><li>The screenshots ([run-A/09-light-1366x900-view-002-round2-report.png](run-A/09-light-1366x900-view-002-round2-report.png), and the dark version) show a title with a rule, a block quote with a left bar, and inline code in monospace on a grey background.</li></ul>**check-ui `AC1`:** also asserts a monospace computed font. |
| 2 | Anchors | PASS | **Independent:**<ul><li>The 001 details DOM links `/view/001/idea.md#triage`. The API keeps the fragment (`/files/001/idea.md#triage`, [run-A/04-api.md](run-A/04-api.md)).</li><li>The rendered `/view/001/idea.md` has `<h2 id="triage">` (step 6 headings).</li></ul>**Scroll position:** only check-ui `AC2 /view/001/idea.md#triage opens with Triage at the top` covers it. That assertion passes when the heading's top is between −2 and 24 px, *or* when the page is at maximum scroll (`scripts/check-ui.ts:293–298, 584–590`). The fallback is the right rule when the page is too short to put the heading at the top. The executor didn't capture the scroll position independently.<br>**Code:** router `anchorScrolling: 'enabled'` (`src/app/app.config.ts:11`), plus `scrollToRouteFragmentWhenReady` after the file loads (`src/app/fragment-scroll.ts`). Listed for a manual check in section 5. |
| 3 | Links inside files | PASS | **Independent:**<ul><li>The article hrefs of `/view/002/status.md` include `/view/002/verification/round-2/report.md` ([run-A/06-dom.md](run-A/06-dom.md)).</li><li>Fixture `900/links.md` in the clone ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md)): `[CLAUDE.md](../../../CLAUDE.md)` renders as `<li>CLAUDE.md</li>` with no `<a>`. The directory, absolute and `mailto:` links are plain text too. `idea.md#triage` becomes `/view/900/idea.md#triage`, the `.log` becomes `/files/900/…/02-test.log`, `https://example.com/` gets `target="_blank" rel="noopener noreferrer"`, and `#links` becomes `/view/900/links.md#links`.</li></ul>**Click:** check-ui `AC3` clicks the anchor (`a.click()`) and waits for `location.pathname` to become the report's path with a rendered body. The app's root click handler routes in-app links, including those inside `innerHTML` (`src/app/app.ts:18–30`).<br>**Unit tests:** `resolveContentLink …` and `resolves links inside files (AC3)` ([run-A/02-test.md](run-A/02-test.md)). |
| 4 | Raw still available | PASS | **Independent:**<ul><li>The Raw links are `<a class="raw-link" href="/files/002/status.md">`, `…/files/002/verification/round-2/report.md` and `…/files/003/verification/run-A/02-test.log` (step 6).</li><li>`curl /files/002/verification/round-2/report.md` and `/files/001/idea.md` are each `cmp`-identical to the clone's file (16907 and 2664 bytes, [run-A/05-http-matrix.md](run-A/05-http-matrix.md)).</li></ul>**check-ui `AC4`:** compares the served bytes with the disk bytes through the Raw href.<br>**Server:** the `/files` handler is unchanged except that `/view/*path` was added to the index routes (`server/app.ts:127`). |
| 5 | No HTML from files | PASS | **Independent, fixture `900/unsafe.md` ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md)):**<ul><li>The article HTML is `&lt;script&gt;alert(1)&lt;/script&gt;` and `&lt;img src=x onerror=alert(1)&gt;` (inline and block).</li><li>The visible text shows both.</li><li>`<img` in the article: 0, and on the whole page: 0. `<script` in the article: 0.</li><li>`![an image](x.png)` renders as the text "an image", and `[a script link](javascript:alert(1))` stays literal text.</li><li>The live CDP check logged no `Page.javascriptDialogOpening`, no console messages and no exceptions, and every request went to 127.0.0.1.</li></ul>**Also:** check-ui `AC5`, and the unit test `shows raw HTML and images as text (AC5)`. See section 3 for the safety argument. |
| 6 | Text files | PASS | **Independent (step 6):**<ul><li>`/view/003/verification/run-A/02-test.log` renders `<pre tabindex="0" class="text-file">` with no child tags.</li><li>Its decoded text equals the clone's file after `/\r+\n/` → `\n` on both sides (6240 = 6240). The CR difference is the documented `--dump-dom` artefact, and the 129 CRLF in the file match the 129 `\r\r\n` in the dump.</li><li>The breadcrumb reads *Work items › 003 › verification/run-A/02-test.log*, with the Raw link.</li></ul>**check-ui `AC6`:** compares `textContent` with the disk file after CRLF → LF. |
| 7 | Decision chips | PASS | **Independent (step 6 `data-tone` extraction):**<ul><li>On the overview, 002's verification chip is `data-tone="approved"` with `b1b5c98 approved, 2026-11-27`, and 001's code review is `neutral` with `not in a structured record`.</li><li>On `/work-items/002`, `74c272b changes requested, 2026-11-27` is `changes`.</li></ul>**Screenshots:** green, grey and amber respectively (light and dark, `09-*-overview.png`, `09-*-wi-002.png`).<br>**Code:** colours in `src/styles.scss:195–233`, and the tone rules in `shared/presentation.ts:12–18`. `unknown` → red exists in code, but current data has no such cell, and the criterion doesn't require one. |
| 8 | Evidence cell always linked | PASS | **Independent:** the overview DOM has `/work-items/001#evidence` (also `#evidence` for 002–004, whose last rows have no link either). The details page has `<h2 id="evidence">` (`src/app/details-page.html:28`).<br>**Opening at the top:** check-ui `AC8`, with the same top-or-maximum-scroll rule as AC2. No independent scroll capture. |
| 9 | Inline code and wrapping | PASS | **Independent:**<ul><li>On `/work-items/002`, the *Workflow revision* cells render `skill at <code>74c272b</code>` and `skill at <code>b1b5c98</code>`. 0 cells contain a backtick ([run-A/06-dom.md](run-A/06-dom.md)).</li><li>The 1366 px screenshots show every hash and date on one line. In overview chips the text wraps between words (`b1b5c98` / `approved,` / `2026-11-27`) but never inside a hash or date. On the details page, the dates and the Evidence and Workflow revision hashes stay whole (`09-light-1366x900-overview.png`, `09-light-1366x2400-wi-002.png`).</li></ul>**check-ui `AC9`:** every `code`/`.nowrap` element outside `.markdown-body` has exactly one client rect at 1366 px. |
| 10 | Dark mode | PASS | **Independent screenshots** of `/`, `/work-items/002` and the report view in emulated dark mode (`09-dark-1366x900-*.png`, which I viewed): near-black background and light text. The approved (dark green), neutral (slate) and changes-requested (brown/amber) chips are distinct, each with light text.<br>**check-ui `AC10`:** body luminance < 0.2 and text > 0.6 on the three pages. On `/`, chip backgrounds differ by tone.<br>**Not seen:** Windows-level dark mode. The criterion explicitly allows emulation. |
| 11 | Narrow window | PASS | **Independent CDP at 390 px** ([run-A/11-narrow-cdp.md](run-A/11-narrow-cdp.md)):<ul><li>`/`: document `scrollWidth` 390 = `clientWidth` 390. The table frame has `overflow-x: auto` (1259 inside 364).</li><li>`/work-items/002`: 375 = 375 (15 px vertical scrollbar). The Evidence frame scrolls (717 inside 334).</li><li>`/view/002/status.md`: 375 = 375. Its wide table (606 px) sits in `div.md-table` with `overflow-x: auto`, so it scrolls inside its frame.</li></ul>**Reachability:** values hidden at 390 px are reachable through those frames' scrollbars (screenshots `11-narrow-*.png`).<br>**check-ui `AC11`:** same `scrollWidth ≤ clientWidth` test.<br>**Caveat:** a long code span in an overview Title or Next actor cell is already cut with an ellipsis at full width (defect 1). |
| 12 | Accessibility | PASS (check-ui only) | **check-ui** ([run-A/10-check-ui.md](run-A/10-check-ui.md)):<ul><li>6 axe runs, on `/`, `/work-items/002` and `/view/002/verification/round-2/report.md` × light and dark, report no violations. The tags are `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, with axe-core 4.14.1 locked in `package-lock.json`.</li><li>On the same three pages, Tab reached every visible `a[href]`, each with a computed outline style other than `none` and at least 1 px wide.</li></ul>**Judgement:** the quoted code matches the criterion.<br>**Not done:** no independent axe run and no human keyboard pass. Automated axe covers only part of WCAG 2.2 AA, which is what the criterion asks for. |
| 13 | Still local and offline | PARTIAL | **Requests to 127.0.0.1 only, independent:**<ul><li>CDP request logs for `/`, `/work-items/002`, `/view/002/status.md` ([run-A/11-narrow-cdp.md](run-A/11-narrow-cdp.md)) and the two fixture views ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md)) list only `127.0.0.1:8765` (index, JS, CSS, API or `/files`, favicon).</li><li>The built `index.html` and CSS contain no URL, `@import`, `url(` or `@font-face`. The JS contains only namespace strings and two documentation strings, none of them fetched ([run-A/06-dom.md](run-A/06-dom.md)). Fonts are `system-ui`, with no icon font.</li><li>The report page specifically is covered only by check-ui `AC13`, which collects every request from all its page loads.</li></ul>**Offline:** the proxy-to-port-9 plus `npm_config_offline` start built and printed `Dashboard at http://127.0.0.1:8765/` without a prompt. `/` returned 200, and the API was byte-identical to step 4 apart from `readAt` ([run-A/14-offline-start.md](run-A/14-offline-start.md)).<br>**Not exercised:** a physically disconnected network, and rendering the three pages in a browser during the offline run. |
| 14 | Still read-only, 003 behaviour kept | PARTIAL | **Clean tree, in the run:**<ul><li>Empty after install (step 1), after the step 7 and 8 restores, and after the final stop (step 15). `--ignored` lists only `.angular/`, `dist/` and `node_modules/`.</li><li>POST and PUT to the API and POST to `/view/…` return `405` with `Allow: GET`.</li><li>The orchestrator's earlier fresh-clone check after commit is also clean (`status.md`, "AC14 after commit").</li><li>Not every view was opened in this run: 7 pages and views by `--dump-dom`, plus the check-ui and CDP loads.</li></ul>**003 criteria:** PASS for 1 (4 work items, all present), 2, 3, 5 (now rendered in `/view`), 6 (001 edited instead of 003, and this time the rendered overview shows `5. Implementation (not started)`, [run-A/08-refresh.md](run-A/08-refresh.md)), 7, 8, 9 (18 rows, screenshot), 11, 13 (`Read at 2026-11-28 13:51`), 14 (links now go to `/view/001/status.md`, as 004 intends), 16 ([run-A/13-this-machine-only.md](run-A/13-this-machine-only.md)), 17 and 18 ([run-A/12-port-options.md](run-A/12-port-options.md)). For 18, the in-use case was run as `node server/main.ts`, which is what `npm start` runs after the build, and the `-- --port 9000` case through `npm start`.<br>**Not fully exercised:**<ul><li>003 AC4 (`no decision yet`, which today's data can't show) and AC10 (missing data) have unit-test evidence only.</li><li>003 AC12 (offline): proxy restriction only.</li><li>003 AC15: no Ctrl+C or back button.</li></ul>These are the same limits as 003's own verification. |
| 15 | Visual foundation | PASS | **Dependencies:** `package.json` lists `@angular/material` and `@angular/cdk` `^22.3.0`, and the lock file has 22.3.0 for both.<br>**DOM:** every page has `<mat-toolbar>`. The overview and details page use `mat-table` with a sticky header row (`mat-mdc-table-sticky`, `sticky: true`) and `<mat-chip>` (16 and 8 chips).<br>**File view:** it uses the toolbar. Its Markdown tables are styled HTML tables, and it shows no decisions, so it has no chips. I read the criterion as "the three pages use these components where they apply". |
| 16 | Tests | PASS | `npm test`: `tests 125`, `pass 125`, `fail 0` ([run-A/02-test.md](run-A/02-test.md)). New tests:<ul><li>`resolveContentLink` (4 tests)</li><li>`renderMarkdown … resolves links inside files (AC3)`</li><li>`… shows raw HTML and images as text (AC5)`</li><li>`githubSlug`</li><li>`decisionTone`, `splitInlineText`</li><li>`fileHrefToViewHref`, `isSpaHref`</li></ul> |

**Counts:** 14 PASS, 2 PARTIAL (AC13, AC14), 0 FAIL.

## 3. Scope, decisions and safety

- **Decisions and proposed defaults: no contradictions found.**
  - **Header bar:** Material toolbar with *Work items* and `Read at …` on the overview and details page. The file view shows no read time, and the spec requires one only for the overview.
  - **Status chips:** colour plus text.
  - **Fixed table header:** sticky header row inside a scrolling frame.
  - **Visible focus:** `:focus-visible` outline.
  - **Light and dark:** follow the system through `color-scheme: light dark` and `light-dark()`, with no toggle.
  - **`/view/<path>` rendered in the browser:** `/files/` serves raw bytes unchanged.
  - **Dashboard links to work-item files point to `/view/`:** no `/files/` href on the overview or details page. Raw links are the only `/files/` links.
  - **Libraries:** markdown-it 15.0.3 + markdown-it-anchor 10.1.0, bundled.
  - **In-file link rules:** `.md` → `/view`, other files → `/files`, anchors kept, outside paths, absolute paths and directories → text, `http(s)` → new tab.
  - **Non-Markdown files:** shown as `pre`, with breadcrumb and Raw link.
  - **Evidence-cell fallback:** `/work-items/NNN#evidence`.
  - **Inline code:** shown as code in titles, next actor, evidence and *Workflow revision*.
  - **003 rules kept:** 127.0.0.1 only, offline, no web fonts, same commands and port messages.
- **Open question 2 (presentation only):** no sort header, filter or quick filter in the templates.
- **Out of scope respected:**
  - No writes: the server's only change is the extra SPA route.
  - No new parsing rules. The one server change keeps `#fragment` on API hrefs and ignores it when ordering gate decisions (`server/work-items.ts:70–76, 96–103, 369`), which is a link change needed for AC2.
  - No syntax highlighting, Mermaid or KaTeX, no image previews (images become text), no theme toggle, no remote access.
- **Additions beyond the literal scope, all supporting it:**
  - `scripts/check-ui.ts` and `axe-core` as a dev dependency, for AC12.
  - The initial bundle budget in `angular.json` raised from 500 kB/1 MB (warning/error) to 1 MB/2 MB. The build is 523 kB raw, 141 kB transferred.
  - README updates.
- **Safety of `bypassSecurityTrustHtml`** (`src/app/file-view-page.ts:52`, rendered with `[innerHTML]` in `file-view-page.html:13`). The output is safe for these reasons:
  1. **Raw HTML is escaped:** markdown-it runs with `html: false` (`shared/markdown.ts:76`), so tags in the source become escaped text.
  2. **Unsafe link schemes are dropped twice:** markdown-it's own link validation refuses `javascript:`, `vbscript:`, `file:` and `data:` targets before any custom code runs (the `javascript:` fixture stayed literal text). The custom core rule then keeps only `/view/…`, `/files/…` or `http(s)` hrefs, and turns everything else into plain text by removing the link tokens (`shared/markdown.ts:18–64, 80–110`).
  3. **Attributes stay escaped:** href values come from markdown-it's normalised (percent-encoded) target, and path segments are re-encoded with `encodeURIComponent`. markdown-it's renderer escapes attribute values, so nothing can break out of an attribute.
  4. **No image elements:** images produce escaped text (`shared/markdown.ts:112–117`).
  5. **Remaining markup is static:** heading ids come from a slug limited to letters, numbers, `_`, `-`, and table and `pre` markup adds only static attributes. Non-Markdown files are shown with interpolation (`{{ s.text }}`), which Angular escapes.
  6. **External links:** they get `rel="noopener noreferrer"`.
  7. **Confirmed in the run:** step 7 found no `img` or `script` in the article, the visible escaped text, and no dialog, console message or exception.

  **Residual risk:** it rests on `html: false` and on the custom link rule staying as they are. The unit test for AC5 guards both. The dashboard is local-only and reads the requester's own records, which further limits exposure.
- **Traversal:** `/view/../../CLAUDE.md` (sent as-is) returns only the SPA shell, not the file. File content is fetched through `/files/`, whose traversal checks are unchanged and still refuse (`404 Not Found` for `/files/../CLAUDE.md` and `/files/../../CLAUDE.md`, plus 17 traversal unit tests).

## 4. Defects and observations

No defect blocks verification.

1. **Long inline code is cut off in overview cells** (low, non-blocking).
   - **What happens:** at 1366 px, 004's Next actor cell shows `requester: try the dashboard (npm start --prefix to…`, with the rest of the code span hidden behind an ellipsis ([run-A/09-light-1366x900-overview.png](run-A/09-light-1366x900-overview.png)). The DOM holds the full text ([run-A/06-dom-overview.html](run-A/06-dom-overview.html)).
   - **Cause:** `code { white-space: nowrap }` (`src/styles.scss:109–116`) inside a column capped at `max-width: 13rem` (`styles.scss:172–176`), in Material cells that clip overflow.
   - **Workaround:** the full value is on the details page.
   - **Scope:** any long code span in an overview Title or Next actor cell.
2. **Scroll position for anchors is shown only by check-ui** (observation).
   - AC2 and AC8 assertions accept "page at maximum scroll" as well as "heading at the top" (`scripts/check-ui.ts:293–298`). That is a reasonable rule for short pages.
   - The executor recorded the links and the target ids, but not the resulting scroll position.
3. **Nested vertical scrolling on the details page** (low, design judgement). The fixed header comes from a table frame capped at `calc(100dvh - 9rem)` with its own scrollbar, inside a page that also scrolls. Both scrollbars are visible at 1366×900 ([run-A/09-dark-1366x900-wi-002.png](run-A/09-dark-1366x900-wi-002.png)). The criteria are met, but whether it feels right is for the product review.
4. **Different targets for non-Markdown links** (observation, as specified).
   - From the dashboard, a non-Markdown evidence link opens the `/view/` text page.
   - From inside a rendered file, the same kind of link opens raw `/files/`.

   Both follow the spec's proposed defaults.
5. **axe tag list** (observation). check-ui runs `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` and doesn't list `wcag22a`. I don't know of axe rules that carry only that tag, so this probably has no effect, but the list could name it for completeness.
6. **Bundle budget raised** to 1 MB warning / 2 MB error (observation). This is needed for Material and markdown-it, and acceptable for a local tool.
7. **Install-script warnings** (low, carried over from 003). npm `allowScripts` warns about 4 packages. Install, build and run all work.

## 5. Manual checks remaining for product review

1. **AC13, offline:**
   - Disconnect the network (Wi-Fi off or cable out), then run `npm start --prefix tools/dashboard`.
   - Confirm that it builds without a prompt.
   - Confirm that `/`, `/work-items/002` and `/view/002/verification/round-2/report.md` look the same as when connected.
2. **AC14 / 003 AC15, Ctrl+C:** in a real terminal, start the dashboard, press Ctrl+C, and confirm that the command ends and `http://127.0.0.1:8765/` no longer answers.
3. **AC2 and AC8, scrolling in a real browser:**
   - On `/work-items/001`, click the Triage `idea.md` link. Confirm that *Triage* is at the top of the view, or as high as the page allows.
   - On the overview, click 001's evidence cell. Confirm that *Evidence* is at the top.
4. **Back button (003 AC15, now with views):** go overview → `002` → the round-2 report → a link inside it. Press Back at each step, and confirm that each page comes back.
5. **AC10 in real Windows dark mode:** switch Windows to dark mode and glance at the three pages, including the chips.
6. **At a glance (the "industry standard" decision):**
   - Judge the overall look.
   - Judge the clipped code in overview cells (defect 1).
   - Judge the nested scrolling on the details page (defect 3).
7. **Optional, 003 AC4 and AC10:** check them with a scratch work item, as described in 003's report. Otherwise accept the passing unit tests.

## 6. Recommendation

**Approve verification.**

- **Evidence:** all 16 criteria were exercised on a fresh clone at the candidate. 14 pass on direct evidence: byte comparisons, HTTP results, rendered DOM, CDP request and dialog logs, and screenshots. AC12 passes on check-ui assertions whose code matches the criterion.
- **PARTIALs:** AC13 and AC14 are partial only because of known environment limits (no physically disconnected network, no Ctrl+C or back button) and 003 preconditions that today's data can't show. None points to a fault.
- **Scope and safety:** the candidate respects the spec's decisions, proposed defaults and out-of-scope list, and rendering untrusted Markdown with `bypassSecurityTrustHtml` is safe as implemented.
- **Remaining findings:** low-severity presentation points for the product review, not grounds for a change request.
