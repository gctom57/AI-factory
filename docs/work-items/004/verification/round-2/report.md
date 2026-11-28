# Work item 004: Verification report, round 2

> Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.

- **Verifier:** claude-opus-5-5, an independent checker subagent. It took no part in the spec, the implementation or the run. It worked read-only: file reads, read-only git commands and viewing the run's PNGs. It also ran one `node -e` that only read the run's JSON extracts.
- **Date:** 2026-11-28
- **Candidate:** `4c4d6b9c320171712599a5047501d0b862c0adee` ("Work item 004: rebuild the dashboard to the reference design (spec-v2)") on `feature/004-dashboard-ux-refresh`. It changes 35 files under `tools/dashboard/`, and its parent `129f7d4` holds the work item's records. Code review approved it in round 1: `docs/work-items/004/feedback/code-review-4c4d6b9.md`, `Outcome: approved`.
- **Approved spec:** `docs/work-items/004/spec-v2.md`.
  - `git hash-object` on the working-tree file gives `20b77e09cb13d4f719085fd4dba1ecee3e17c2e0`.
  - The clone's `git rev-parse HEAD:docs/work-items/004/spec-v2.md` gives the same blob ([run-A/00-environment.md](run-A/00-environment.md)).
  - Both match the spec-v2 row of the Approval table in `status.md` ("Requester's words: `/spec 004 approve v2`").
  - That approval accepts all proposed defaults and the proposed answers to the 4 open questions: 1 (b), 3 (a), 4 (a) and 5 (a).
- **Code unchanged after the candidate:** yes.
  - HEAD is `4c4d6b9c320171712599a5047501d0b862c0adee`.
  - `git diff --stat 4c4d6b9 HEAD -- tools/` is empty, and so is `git status --porcelain -- tools/`.
  - The requester's copy has only two uncommitted changes, both workflow records: `docs/work-items/004/status.md` (modified) and `docs/work-items/004/feedback/code-review-4c4d6b9.md` (untracked).

## 1. Integrity

- **Environment** ([run-A/00-environment.md](run-A/00-environment.md)):
  - The run used a fresh clone of the requester's repository, detached at `4c4d6b9c320171712599a5047501d0b862c0adee`, and `git status --porcelain` printed nothing.
  - Node `v24.21.0`, npm `11.19.0`, `core.autocrlf=true`. Port 8765 was free before the start.
  - The `ls-tree` lists the new `shared/derive.ts`, `server/test/derive.test.ts`, the `fixtures/ui/{misc,order}` items and `src/app/gate-status.ts`. `decision-chip.ts` and `header-state.ts` are gone.
- **Install** ([run-A/01-install.md](run-A/01-install.md)):
  - `npm ci`: `added 331 packages`, `found 0 vulnerabilities`, and `git status --porcelain` was empty afterwards.
  - There is no `@angular/material` or `@angular/cdk` in `package.json`, in `package-lock.json` or under `node_modules`.
  - npm warned about install scripts for 4 packages, the same warning as in round 1.
- **The run tested the clone's server:**
  - PID 1700 was listening on `127.0.0.1:8765`, and its build printed no warnings ([run-A/03-start.md](run-A/03-start.md)).
  - The `/files/` bodies are `cmp`-identical to the clone's files, CRLF bytes included (78 = 78) ([run-A/05-http-matrix.md](run-A/05-http-matrix.md)).
  - The fixtures 900 and 910–916 written into the clone showed up in the API. After they were removed, the API listed 001–004 again ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md), [run-A/08-refresh.md](run-A/08-refresh.md)).
  - After `taskkill`, the address refused connections (curl exit 7) ([run-A/14-offline-start.md](run-A/14-offline-start.md)).
- **Data at the candidate:**
  - 001–003 are at `10. Monitor`. 004 is at `5. Implementation`, with next actor ``requester: try the dashboard (`npm start --prefix tools/dashboard`), then ask for the spec-v2 implementation …``.
  - The spec's example values for 004 (`4. Spec review`) are out of date, so stage-dependent criteria were judged by their rules, on these records and on the run's own fixtures.
  - The fixtures used today's real clock (2026-11-28), not check:ui's fixed clock (2026-12-10).
- **The candidate's own `npm run check:ui`** ([run-A/10-check-ui.log](run-A/10-check-ui.log)):
  - It ended `65 passed, 1 failed` with exit code 1. The failure was `FAIL AC9 hashes and dates not split at 1366px /: split across lines: npm start --prefix tools/dashboard`.
  - `status.md` reports `check:ui 66/66`. That cannot be reproduced at the candidate: the run doesn't show which records the implementer's run read, and the result depends on the records (defect 1).
  - So in this report, check:ui counts as supporting evidence only. Where a verdict rests on it alone (axe for AC12), I judged the assertion code quoted in [run-A/10-check-ui.md](run-A/10-check-ui.md).
- **Executor slips, weighed:**
  - **Step 3:** a grep ran from the wrong directory first and was re-run correctly.
  - **Step 5:** a CR count was wrong because of quoting. The recount shows 78 = 78.
  - **Step 6:** three trial runs were not kept. One failed on a Git Bash path rewrite, one hung on a script edit, and one succeeded but its outputs were deleted. The recorded dumps come from the logged command.
  - **Step 8:** the clipped `08-long-row-<w>-row.png` screenshots are offset. I used the full-viewport `08-long-row-<w>.png` screenshots and the measurements in `08-layout.log`.
  - **Step 12:** one block shows a single exit code for two commands. Both outputs are shown.
  - **Step 15:** `git -C /h/dev/AI-factory status --porcelain` was run on the requester's repository. It is a read, though Git may refresh the index, and its output matches the session's starting snapshot.
  - **Steps 8, 13 and 14:** some checks were "added for context" (filters with fixtures, `localhost`, pages loaded on the offline server).

  None of these changes a verdict.
- **Limits on representativeness:**
  - **Network:** restricted with proxies pointed at `127.0.0.1:9` plus `npm_config_offline=true`. It was not physically disconnected.
  - **Stopping:** servers were stopped with `taskkill /F`, not Ctrl+C.
  - **Browser:** headless Chrome 158 only. Clicks and Tab presses are CDP input events, not a person, and dark mode is emulated.
  - **AC12 axe:** there is no independent axe run.

## 2. Results by criterion

"Independent" means the executor's own CDP, HTTP and screenshot records, not the candidate's `check:ui`.

| # | Criterion | Verdict | Evidence |
|---|---|---|---|
| 1 | Rendered Markdown | PASS | **Independent:**<ul><li>`/work-items/002` links `/view/002/verification/round-2/report.md` (Tab stop 17 in [run-A/11-cdp.md](run-A/11-cdp.md)).</li><li>The rendered report has 1 `h1`, 8 `h2`, 3 `table` with 3 `thead` and 11 `th`, 118 `code` and 1 `blockquote`.</li><li>The text contains neither `\|---\|` nor `**`. Code uses `ui-monospace…` and tables have a `1px solid` border ([run-A/06-dom.md](run-A/06-dom.md)).</li><li>Screenshots: `09-*-1366x900-view-002-round2-report.png`.</li></ul>check:ui `AC1` also passes. |
| 2 | Anchors | PASS | **Independent (step 11 B6):**<ul><li>Clicking `idea.md#triage` on `/work-items/001` opens `/view/001/idea.md#triage`, with the Triage heading 80.9 px from the top.</li><li>`scrollY` is 362, which equals the maximum scroll, so the page is as far down as it goes.</li><li>`<h2 id="triage">` is present (step 6).</li></ul>This is the same top-or-maximum-scroll rule as round 1, and this time it was captured independently. |
| 3 | Links inside files | PASS | **Independent:**<ul><li>The article of `/view/002/status.md` contains `href="/view/002/verification/round-2/report.md"` ([run-A/06-dom-view-002-status-md.html](run-A/06-dom-view-002-status-md.html)).</li><li>In fixture `900/links.md`, `../../../CLAUDE.md` renders as plain `<li>CLAUDE.md</li>`. Directory, absolute and `mailto:` targets are text too, `.log` goes to `/files/…`, `https` gets `target="_blank" rel="noopener noreferrer"`, and anchors are kept ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md)).</li></ul>**Click:** only check:ui `AC3` clicks the link. The app's in-app click routing is the same as in round 1 (`src/app/app.ts`; the diff only drops the toolbar). |
| 4 | Raw still available | PASS | **Independent:**<ul><li>The Raw links point to `/files/…` (step 6).</li><li>`/files/002/status.md` (11292 bytes) and `/files/002/verification/round-2/report.md` (16907 bytes) are `cmp`-identical to the clone's files ([run-A/05-http-matrix.md](run-A/05-http-matrix.md)).</li></ul>check:ui `AC4` also passes. |
| 5 | No HTML from files | PASS | **Independent ([run-A/07-unsafe-fixture.md](run-A/07-unsafe-fixture.md)):**<ul><li>The article HTML has `&lt;script&gt;…` and both `&lt;img …&gt;` as text.</li><li>0 `img` and 0 `script` in the article, and 0 `img` on the page.</li><li>`javascript:` stays literal text.</li><li>No dialog, console, exception or log event, and only 127.0.0.1 requests.</li></ul>See section 3. |
| 6 | Text files | PASS | **Independent (step 6):**<ul><li>`/view/003/verification/run-A/02-test.log` renders `pre.text-file` with 0 child elements.</li><li>`equalRaw: true` against the 6615-byte disk file, CRLF kept.</li><li>The breadcrumb reads *AI Software Factory › 003 › verification/run-A/02-test.log*, with Raw → `/files/003/…`.</li></ul> |
| 7 | Gate status columns | PASS | **Independent:**<ul><li>The headers are *Spec review, Code review, Verification, Product review*, exactly four.</li><li>002 shows `passed` ×4. 001 shows `passed` for Spec review and `not-recorded` for the other three. All of them are `<A>` links to `/work-items/NNN#<gate>` ([run-A/06-dom.md](run-A/06-dom.md)).</li><li>Shapes (step 11 B8): passed is a filled dot with a tick, failed a filled dot with a cross, in progress a half-gradient, not recorded a solid outline and not started a dashed outline.</li><li>Fixtures ([run-A/08-refresh.md](run-A/08-refresh.md)): 912 at `6. Code review` shows Code review `in-progress`. 913 at `5. Implementation`, whose latest verification round is changes requested, shows Verification `failed` and Product review `not-started`, as a `SPAN` with no link.</li></ul>**Code:** `shared/derive.ts:143-154`, `src/app/gate-status.ts:11`. |
| 8 | Evidence links | PASS | **Independent:**<ul><li>Every row has "All evidence" → `/work-items/NNN` (step 6).</li><li>Clicking 002's Verification status (step 11 B5) opens `/work-items/002#verification` with the card top at 15.7 px.</li><li>`.is-target` is set only on `#verification`, with a 1 px box-shadow and an ink-coloured border (`src/styles.scss:639-642`). See [run-A/11-verification-card.png](run-A/11-verification-card.png).</li></ul> |
| 9 | Inline code and wrapping | PASS (check:ui failure judged a check-script defect) | **Independent:**<ul><li>The 002 Verification card shows ref "skill at <code>74c272b</code>". 0 backticks in the page text on all evidence pages (step 6, screenshot 11).</li><li>The hash/date line-box probe (`06-dom.mjs:15-31`) found 0 splits at 1366 px:<ul><li>overview and `/?stage=shipped` (on the real overview, hashes appear only in tooltips);</li><li>`/work-items/001` (50 matches), `/002` (87) and `/004` (52);</li><li>the fixture overview (5, including `aaaaaaa`, `bbbbbbb` and `ccccccc` inside next-step code) and `/work-items/913` (41).</li></ul></li><li>Long next step, fixture 916 (200 characters): shown in full with no `…` and no `text-overflow: ellipsis`. Cell `scrollWidth` = `clientWidth` at 1366, 800 and 390 px (260/260, 334/334, 321/321). The 67-character code span wraps onto 5, 3 and 3 lines and never extends past the cell ([run-A/08-refresh.md](run-A/08-refresh.md)).</li></ul>**check:ui `AC9 … /` FAIL:**<ul><li>It flags the code span `npm start --prefix tools/dashboard` in 004's next step, which wraps on purpose (`src/styles.scss:104-111`).</li><li>That span is neither a hash nor a date, and criterion 9's third bullet and the next-step default require wrapping.</li><li>The check's selector `code, .nowrap` (`scripts/check-ui.ts:684-686`) is broader than the criterion. Defect 1. |
| 10 | Dark mode | PASS | **Independent:**<ul><li>Emulated dark: body `rgb(25,25,24)`, text `rgb(237,237,235)` on all 8 dark shots ([run-A/09-screenshots.md](run-A/09-screenshots.md)).</li><li>The five legend marks keep distinct shapes in dark. The "You" badge is inverted (`rgb(237,237,235)` background). A pressed filter has a 14 % tint and weight 600; an unpressed one is transparent with weight 400 (step 11 B8).</li><li>Viewed: `09-dark-1366x900-overview.png`.</li></ul>**Claude badge in dark:** its outline style was not captured independently. check:ui `AC10 you and claude markers differ in dark mode` covers it. |
| 11 | Narrow window | PARTIAL | **Independent at 390 px ([run-A/11-cdp.md](run-A/11-cdp.md) A):**<ul><li>Document `scrollWidth` = `clientWidth` = 375 on `/`, `/work-items/002` and `/view/002/status.md`.</li><li>Overview rows have `display: grid` (cards), and the stations sit on 2 rows.</li><li>The wide Markdown table of `status.md` scrolls inside `div.md-table` (606 inside 351).</li></ul>**Not met:** "every value shown at full width is still reachable" fails for the station label **Implementation**. Its 91 px label box overflows its station, and the next station paints over it, so it shows as "Implementati". There is no wrap, tooltip or scroll to reveal it (`stationLabelsOverflowing` in step 11, [run-A/09-light-390x1600-overview.png](run-A/09-light-390x1600-overview.png)). The same clipping shows at 800 px ([run-A/09-light-800x1200-overview.png](run-A/09-light-800x1200-overview.png)). Defect 2.<br>The label stays in the button's accessible name, and 004's card shows "Implementation" as its stage. |
| 12 | Accessibility | PASS (axe: check:ui only) | **check:ui:** 8 axe runs, on `/`, `/?stage=shipped`, `/work-items/002` and the report view × light and dark, report no violations. The tags are `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` (`scripts/check-ui.ts:487-501`).<br>**Independent Tab pass (step 11 B7):**<ul><li>`/`: 35 of 35 visible controls reached (summary link, 8 stations, 3 who buttons, title, linked statuses, All evidence).</li><li>`/work-items/002`: 33 of 33 reached.</li><li>Every stop has `:focus-visible` and a `solid 2px` outline.</li><li>Stations and who buttons expose `aria-pressed` `true`/`false`.</li></ul>**Not done:** no independent axe run, and no Tab pass on the file view (check:ui covers both). |
| 13 | Still local and offline | PARTIAL | **Independent:**<ul><li>Step 11 saw 60 requests, all to `127.0.0.1:8765`, with no font requests. Steps 6 and 7 saw 4–5 requests per page, all local.</li><li>The built CSS and `index.html` contain no `http`, `@import`, `url(` or `@font-face`, and nothing contains `woff`. The 32 `http` strings in the JS are library constants ([run-A/06-dom.md](run-A/06-dom.md)).</li></ul>**Offline approximation:** with the proxies plus `npm_config_offline`, the build completed and printed `Dashboard at http://127.0.0.1:8765/`. The API was byte-identical to step 4 apart from `readAt`, and `/`, `/work-items/002` and the report rendered ([run-A/14-offline-start.md](run-A/14-offline-start.md)).<br>**Not exercised:** a physically disconnected network. |
| 14 | Still read-only, 003 behaviour kept | PARTIAL | **Clean tree:**<ul><li>Empty after install, after removing fixtures 900 and 910–916, and after the final stop. `--ignored` lists only `.angular/`, `dist/` and `node_modules/` ([run-A/15-stop-final-state.md](run-A/15-stop-final-state.md)).</li><li>POST, PUT and DELETE return 405 with `Allow: GET`.</li></ul>**003 spec-v4 criteria:**<ul><li>PASS: 1 (4 items), 3 (tooltip `spec-v3 approved, 2026-11-27`), 5, 6 (fixtures appeared and disappeared on reload without a restart), 11, 13 (`Read at 2026-11-28 17:32`), 15 (build and `Dashboard at`; direct load of `/work-items/002`), 16 ([run-A/13-this-machine-only.md](run-A/13-this-machine-only.md)), 17 (traversal 404, POST 405, bytes identical) and 18 ([run-A/12-port-options.md](run-A/12-port-options.md)).</li><li>2, 7, 8, 9 and 14 changed as 004's criteria 7, 8, 17–22 allow. 002's details still list all 18 evidence rows (3+2+4+1 gate rows plus 8 in Other stages).</li></ul>**Not fully exercised:**<ul><li>003 AC4: today's data can't show it. Fixture 916 shows Spec review "Not started".</li><li>003 AC10: unit tests only (`004 with idea.md only is unknown with note status.md missing`).</li><li>003 AC12: proxy restriction only.</li><li>003 AC15: no Ctrl+C.</li><li>Not every view was opened.</li></ul> |
| 15 | Visual foundation | PASS | **Independent:**<ul><li>`package.json` and the lock file have no `@angular/material` or `@angular/cdk`, and `node_modules` has neither ([run-A/01-install.md](run-A/01-install.md)).</li><li>`mat-` elements: 0 on all 9 step-6 pages, plus the step 8 and 14 pages.</li></ul> |
| 16 | Tests | PASS | `npm test`: `tests 176`, `pass 176`, `fail 0` ([run-A/02-test.md](run-A/02-test.md)). The suites include `resolveContentLink`, `renderMarkdown … (AC5)`, `actorOf`, `nextStepText`, `gateStatus`, `stationOf`, `stationCounts`, `daysBetween`, `formatDays and waitInfo`, `compareUrgency`, `summarize` and `ui fixtures at 2026-12-10 12:00`. |
| 17 | Stage strip | PASS | **Independent:**<ul><li>The 8 stations are in the specified order. On real data: Implementation 1 [1 on you], Shipped 3, all others 0. The counts add up to 4 rows (step 6).</li><li>With fixtures: Verification 1 [1 on you] (910, `requester:`), Spec review 1 [1 on you] and Implementation 2 [1 on you]. The counts add up to 11, the number of payload items ([run-A/08-refresh.md](run-A/08-refresh.md)).</li></ul> |
| 18 | Filters | PASS | **Independent (step 11 B1–B4, CDP mouse presses):**<ul><li>Shipped → `/?stage=shipped`, rows 003, 002, 001, `aria-pressed=true`, "Clear filters" shown. Pressing it again → `/` with 4 rows.</li><li>Then Waiting on you → `/?stage=shipped&who=you`, "No items match these filters." Clear filters → `/`.</li><li>Reload keeps the filter, and `history.back()` restores it.</li><li>With Claude: 0 without fixtures. With three Claude fixtures it shows 3 and lists only 912, 913 and 916 (step 8).</li></ul>check:ui covers the exact "+1" case (fixture 907). |
| 19 | Who acts next | PASS | **Independent (step 8):**<ul><li>910, 004 and 911 show "You" (`sf-who sf-who-you`, solid ink). 912, 913 and 916 show "Claude" (`sf-who`, outlined). 915 shows "Other" (outlined), with the text kept as is (`Someone else: run the product review in a fresh project.`).</li><li>Each badge is followed by the rest of the first sentence.</li><li>001 shows only "Shipped 27 Nov", with no badge (step 6).</li></ul>See screenshot `08-long-row-1366.png`. |
| 20 | Wait times | PASS | **Independent, real clock 2026-11-28 ([run-A/08-refresh.md](run-A/08-refresh.md)):**<ul><li>910 shows "waiting 3 d" with class `is-late` (amber `--sf-warn`, `src/styles.scss:566-569`), and the summary names 910.</li><li>911 shows "waiting today", not late.</li><li>912 shows "for 1 d", not late.</li></ul>**Code:** `shared/derive.ts:113-132` (`LATE_DAYS = 2`). |
| 21 | Evidence page grouped by gate | PASS | **Independent (step 6, `/work-items/002`):**<ul><li>Header: "← All items", `002` / `Stage: Shipped`, the title in serif, the full next step and `status.md` → `/view/002/status.md`.</li><li>Cards in the order spec-review, code-review, verification, product-review, each with its status and the exact question.</li><li>Verification: 4 evidence rows, then "Round 1: changes requested" `74c272b` → `/view/002/feedback/verification-74c272b.md` and "Round 1: approved" `b1b5c98` → `…verification-b1b5c98.md`.</li><li>Other stages has groups 1, 2, 3, 5 and 9, and History has 15 lines.</li><li>`/work-items/001`: Code review shows `not-recorded` with 2 `6. Code review` rows.</li></ul> |
| 22 | Summary line and order | PASS | **Independent, with fixtures A=910, B=911, C=912, D=913 and E=914, plus 004, 915 and 916:**<ul><li>Order: 910, 004, 911, 915, 912, 913, 916, 003, 002, 001, 914. That keeps A, B, C, D, E in order and follows every rule of the default, including the tie-breaks.</li><li>Summary: "Waiting on you: 3 of 7 open items. Longest wait: 910 in Verification, 3 d."</li></ul>**The exact sentence "2 of 4 … 901 … 3 d.":** check:ui `AC22` checks it on fixtures 901–905. Code: `shared/derive.ts:192-255`. |

**Counts:** 19 PASS, 3 PARTIAL (AC11, AC13, AC14), 0 FAIL.

## 3. Scope, decisions and safety

- **Proposed defaults: all followed.**
  - **Title and read time:** title "AI Software Factory", with `Read at …` in small muted text under the summary.
  - **Fonts:** system serif, sans and mono (`src/styles.scss:21-23`), with no font files.
  - **Colours:** light/dark tokens, with green, red and amber only for status and late waits.
  - **Single scroll:** no sticky header and no `max-height`, so the nested scrolling from round 1 (observation 3) is gone.
  - **Who acts next:** `requester` (any case) → You, `Claude` → Claude, anything else → Other (`shared/derive.ts:87-92`).
  - **Next step:** the first sentence minus the actor word, wrapping. The evidence page shows the full text.
  - **Gate status:** precedence In progress → Passed/Failed → Not recorded → Not started, each with its own shape. Every status except Not started links to its card. The tooltip and accessible name read, for example, "Verification: Failed, c8605d7 changes requested, 2026-11-28", exactly the spec's example.
  - **Summary line, filters, order and evidence page:** the summary line and the filters in the address (`?stage=`, `?who=`) are as specified. The urgency order is as specified. The evidence page has the header, gate cards with the reference's questions, Other stages and History.
  - **Kept from round 1:** "All evidence" column, `/view/` rendering with Raw, markdown-it with markdown-it-anchor, the in-file link rules, `pre` for non-Markdown files, inline code shown as code, `prefers-color-scheme` with no toggle, and all 003 rules (127.0.0.1 only, offline, commands, port messages).
- **Open questions:**
  - **1 (b):** own CSS, with Material and CDK removed.
  - **3 (a):** 8 stations, with Ship separate.
  - **4 (a):** whole days since the last dated History line, amber from 2 days.
  - **5 (a):** 004 shows Code review Passed and Verification Failed, both for `c8605d7`, as in Example 1's note.
  - **Adaptation not in the spec:** a Claude wait dated today reads "since today" (913, 916). The criteria only fix "for 1 d", so this is consistent with them.
- **Scope:**
  - **In scope:** all 7 items are present.
  - **Out of scope, respected:** no writes (only `GET` routes; the server change adds an injectable clock and derived fields). No record changes. No header sorting or text search, and no filters beyond stage and who. No highlighting, Mermaid or KaTeX, no live updates, no theme toggle, no amber setting, no "Sample data" tag.
  - **Spec wording vs behaviour:** the server now reads the `## History` section (`server/work-items.ts:246`), which 003 did not. The out-of-scope line says new values come "from what 003 already reads", but open question 4 (a) and criterion 21's History list require this read. The candidate follows the approved criteria.
  - **Additions:**
    - UI fixtures 901–907 under `server/test/fixtures/ui/`;
    - `check:ui` rewritten for spec-v2;
    - the initial bundle budget lowered to 700 kB/1 MB (the build is 405.07 kB);
    - README updates.
- **Read-only:** POST, PUT and DELETE return 405 with `Allow: GET`. Traversal returns 404 (`/files/..%2f..%2fCLAUDE.md`, and `--path-as-is /files/../package.json`), and the 17 traversal unit tests pass. The clean-tree results are listed under AC14.
- **HTML safety:**
  - `shared/markdown.ts` is not in this commit. It still uses `html: false` (`shared/markdown.ts:76`).
  - The `bypassSecurityTrustHtml` binding (`src/app/file-view-page.ts:50`, `[innerHTML]` in `file-view-page.html:13`) is unchanged apart from removing the header state. The safety argument in [../report.md](../report.md) section 3 still holds.
  - Step 7 confirmed it again: no `img` or `script` elements, escaped text, and no dialogs or console messages.
  - The new overview, evidence-page and gate-status templates use only interpolation and `[href]` bindings, with no `innerHTML`. Their hrefs are built from server ids (`^\d{3}$`) and gate ids, or through `fileHrefToViewHref`.

## 4. Defects and observations

1. **check:ui's AC9 check contradicts criterion 9 and fails at the candidate** (medium for the evidence tooling; not a product defect).
   - **What happens:** `scripts/check-ui.ts:684-686` requires every `code`/`.nowrap` outside `.markdown-body` to have one client rect at 1366 px. Inline code in a next step is meant to wrap (`src/styles.scss:104-111`, criterion 9's third bullet, and the next-step default). So any long code span in a real next step fails the check, and `npm run check:ui` exits 1 at `4c4d6b9c320171712599a5047501d0b862c0adee` (`65 passed, 1 failed`).
   - **Data dependence:** the "real" checks read the live `docs/work-items`: AC9 `/`, AC17 "Shipped 3", AC18's shipped set 001–003, and AC7's 001/002 cells. Their results drift as records change, which is why `status.md`'s "66/66" doesn't reproduce.
   - **Suggested fix:** test only hash and date matches (as the executor's probe does), or exclude `.sf-next-text code`, `.sf-item-next-text code` and `.sf-title-link code`. Run the record-dependent checks on a fixed fixture copy.
2. **Station labels are clipped at narrow and medium widths** (low; the reason AC11 is PARTIAL).
   - **What happens:** "Implementation" shows as "Implementati" at 390 px and at 800 px.
   - **Cause:** stations are `minmax(0,1fr)` grid cells with `min-width: 0` (`src/styles.scss:164-189`, `:964-966`). The label is one long word with no wrap, hyphenation or title (`:235-238`; `overview-page.html:16`), and the next station paints over the overflow.
   - **Workaround:** the full label is in the button's accessible name.
3. **Dates split inside rendered Markdown tables** (low observation, outside criterion 9's pages).
   - On `/view/002/status.md` at 1366 px, 18 matches of `2026-11-27` in the Date column split across two lines (step 6).
   - `.markdown-body` tables have no date protection, and auto table layout squeezes that column.
   - This repeats 003's known issue in the file view.
4. **Spec-review decision order for 004** (low observation, inherited from 003's rule).
   - The card lists "spec-v1 changes requested" before "spec-v1 approved", although the approval came first. The cause is the sort "by K, changes requested before approved" (`server/work-items.ts:339`).
   - Here the status is right, because spec-v2 is approved. But a review that requests changes on an already-approved revision, with no newer approval, would show Passed.
5. **Wait/shipped label glued to the next step on the evidence page** (very low).
   - It reads "…below.Shipped 27 Nov", and the textContent is the same (`src/app/details-page.html:10-12`), because whitespace between the spans is dropped.
6. **axe tag list** (observation, carried over from round 1). It omits `wcag22a`. That probably has no effect, but criterion 12 says "WCAG 2.2 A and AA".
7. **Install-script warnings** for 4 packages (low, carried over from 003). Install, build and run all work.

## 5. Manual checks remaining for product review

1. **AC13, offline:**
   - Turn off Wi-Fi or unplug the network, then run `npm start --prefix tools/dashboard`.
   - Confirm that it builds without a prompt.
   - Confirm that `/`, `/work-items/002` and `/view/002/verification/round-2/report.md` look the same as when connected.
2. **003 AC15, Ctrl+C:** in a real terminal, start the dashboard, press Ctrl+C, and confirm that `http://127.0.0.1:8765/` no longer answers.
3. **Back button and scrolling in a real browser:**
   - Go overview → 002's Verification status → a feedback link → a link inside it, and press Back at each step.
   - Click Triage `idea.md` on `/work-items/001`.
4. **AC10 in real Windows dark mode:** glance at the gate marks, the You and Claude badges, and the pressed filters.
5. **Look against the reference:**
   - the clipped station label at 390 and 800 px (defect 2);
   - the date wrapping in rendered tables (observation 3);
   - the order of 004's spec-review decisions (observation 4);
   - "since today" for Claude.
6. **After any fix:** re-run `npm run check:ui` on the candidate's own records, and expect 0 failures.
7. **Optional, 003 AC4 and AC10:** check them with a scratch work item, or accept the unit tests.

## 6. Recommendation

**Request changes (small, bounded).**

- **Why:**
  - **AC11 is not fully met:** a station label visibly cuts off at 390 px, and also at 800 px.
  - **check:ui fails at the candidate:** the committed `npm run check:ui` fails at `4c4d6b9c320171712599a5047501d0b862c0adee`, because its AC9 check contradicts criterion 9's own wrapping rule. That leaves the project's UI check red and makes it unreliable as regression evidence.
  - Both fixes are a few lines of CSS and check-script code.
- **Everything else holds:**
  - The other 19 criteria pass, almost all on independent evidence: byte comparisons, HTTP results, CDP DOM, clicks, reloads and back navigation, Tab order, request logs, and screenshots.
  - AC13 and AC14 are partial only because of known environment limits.
  - Scope, decisions and HTML safety are respected.
- **Re-verification:** a focused re-check of AC9 (with the check script), AC11 and a full `check:ui` run would be enough.
- **If the requester accepts defect 2 as cosmetic and treats defect 1 as tooling only,** the product evidence alone would support approval.
