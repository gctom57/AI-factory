# Work item 003: Verification report

> Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.

- **Verifier:** claude-opus-5-5 (independent checker subagent; took no part in the spec, the implementation or the run)
- **Date:** 2026-11-28
- **Candidate:** `9e5fa9ad4e40d226f0bfc6cb461e53b525019b8f` ("Work item 003: implement local dashboard") on `feature/003-work-item-dashboard`. Code review approved it: `docs/work-items/003/feedback/code-review-9e5fa9a.md`, `Outcome: approved`.
- **Approved spec:** `docs/work-items/003/spec-v4.md`. `git hash-object` on the working-tree file gives `7f4ac2a331a7a95d585bea08bec9fa9e45511324`, and `git ls-tree 9e5fa9a` gives the same blob. Both match the Approval table in `status.md`.
- **Code unchanged after the candidate:** yes. HEAD is `9e5fa9a`, so `git diff --stat 9e5fa9a HEAD -- tools/` is empty, and `git diff --quiet 9e5fa9a -- tools/` (working tree) also reports no change. The only uncommitted changes in the requester's copy are under `docs/work-items/003/` (`status.md`, `feedback/`, `verification/`).

## 1. Integrity

- **Environment** (`00-environment.md`): the fresh clone is at HEAD `9e5fa9ad4e40d226f0bfc6cb461e53b525019b8f`, and `git status --porcelain` printed nothing. Node `v24.21.0`, npm `11.19.0`, `core.autocrlf` = `true`. The `ls-tree` of `tools/dashboard` lists the candidate's server, src, shared, tests and fixtures.
- **Install** (`01-install.log`): `added 320 packages`, `found 0 vulnerabilities`. `git status --porcelain` afterwards was empty (`01-git-status.txt`).
- **The run tested the clone's server, not the requester's.** Attempt 1 at 08:09 hit `Port 8765 is in use` because the requester's own server was listening (PID 20176, started 08:07:15 from the working copy). The executor didn't touch that process. Attempt 2 at 08:14 started PID 3280 (`03-start.log`). The rest of the run demonstrably went to PID 3280 in the clone:
  - `06-http.txt` names PID 3280 in its header.
  - Every `/files/` body in step 5 is byte-identical to the clone's `docs/work-items` (`05-links.txt`).
  - The step 7 edit to the clone's `003/status.md` showed up in the API.
  - Killing 3280 in step 12 made the address stop answering.
- **What 003 looks like in this run.** At the candidate, 003's committed `status.md` says `Current stage: 6. Code review` and records the spec-v4 approval, so the run shows that state. The spec's examples ("9 rows", "no decision yet", `4. Spec review`) are out of date, and I judged 003 by the rules.
- **Limits on representativeness:**
  - The network was restricted with proxy variables pointing to port 9 plus `npm_config_offline=true`. It was not disconnected.
  - Servers were stopped with `taskkill /F`, not Ctrl+C.
  - Pages were rendered with headless Chrome (`--dump-dom` and screenshots). No interactive browser session was used, so the back button was never pressed.

## 2. Results by criterion

| # | Criterion | Verdict | Evidence |
|---|---|---|---|
| 1 | Every work item listed | PASS | `04-api.json`: `workItems` ids are `001`, `002`, `003` and nothing else. `10-overview-dom.html` has exactly three `<tr>` in `tbody`, linking `/work-items/001`, `/002` and `/003`. In step 8, 004 and 005 appeared only while they existed (`ids: ["001","002","003","004","005"]`) and were then removed. |
| 2 | Stage and next actor | PASS | 002: `"stage": "10. Monitor"`, `"nextActorShort": "requester."` (`04-api.json`). The overview DOM row for 002 shows `10. Monitor` and `requester.`. The screenshot `10-overview.png` agrees. |
| 3 | Spec review decision | PASS | 002 spec-review summary is `"spec-v3 approved, 2026-11-27"`, linked to `/files/002/status.md`. It is rendered in the overview DOM and screenshot. |
| 4 | No decision yet | PARTIAL | The given state can't be reproduced with the candidate's data: 003 now records `spec-v4 approved, 2026-11-27`, and the 005 copy in step 8 inherited that approval. No end-to-end display of `no decision yet` was exercised. The only evidence in this run is the passing unit test `005 with CRLF and BOM: … spec-v1 no decision yet` (`02-test.log`). It asserts `text: 'no decision yet (latest: spec-v1)'` (`server/test/work-items.test.ts:336–342`). Not exercised: the rendered overview for a work item with no approval. |
| 5 | Evidence reachable | PASS | The details DOM links `<a href="/files/002/verification/round-2/report.md">`. In `06-http.txt`, the GET returns `200 OK`, `text/plain; charset=utf-8`, 16907 bytes, and `cmp` against disk exits 0. It is also listed in `05-links.txt` as `200 … yes`. |
| 6 | Current after a browser refresh | PASS | `07-refresh.txt`: before the edit, `"stage":"6. Code review"`. After replacing line 4 in the clone (no restart), `"stage":"5. Implementation (not started)"`. The file was then restored and `git status` was clean. Every page load reads afresh: the index has `Cache-Control: no-cache`, the API has `no-store` (`06-http.txt`), and `readAt` moved from `08:14` (step 4) to `08:16`, `08:17` and `08:18` (rendered pages). The service is a plain `http.get` per page load. Not captured: a rendered page showing the edited stage. The server and API part, which the criterion depends on, was exercised directly. |
| 7 | Latest gate decision | PASS | Overview verification cell for 002: `` `b1b5c98` approved, 2026-11-27 ``, linked to `/files/002/feedback/verification-b1b5c98.md` (DOM and screenshot). The details DOM lists, in order, `74c272b changes requested, 2026-11-27 (round 1)` → `/files/002/feedback/verification-74c272b.md`, then `b1b5c98 approved, 2026-11-27 (round 1)` → `/files/002/feedback/verification-b1b5c98.md`. Both return 200 and are byte-identical (`05-links.txt`). |
| 8 | One row and first sentence | PASS | There is one `<tr>` per work item, in the order 001, 002, 003. 002's next-actor cell is `requester.`. The details page shows the full text, starting "requester. Use `/gate` at real code-review…" and ending "…known minor issues below." (`10-details-002-dom.html`, `10-details-002.png`). |
| 9 | Evidence summary | PASS | The overview shows `18 rows; latest: 9. Ship` for 002 (API and DOM). The details DOM has 18 Evidence `<tr>` rows, from `1. Intake` to `9. Ship`. The cell is unlinked because the `9. Ship` row contains no link (see defect 2). |
| 10 | Missing data | PASS | `08-missing.txt`: 004 (with `idea.md` only) gives `"title": "unknown"`, `"stage": "unknown"`, `"nextActor": "unknown"`, `"note": "status.md missing"`, and all gates `unknown`. 005 (a CRLF copy of 003's status with the `Next actor` line removed) gives `"nextActor": "unknown"` and keeps its other values. 001–003 were still listed. Their field values weren't printed in step 8, and the 004 row wasn't rendered in a browser. The template shows `note` under the stage (`overview-page.html`, `<div class="note">`). The unit tests `004 … status.md missing` and `005 … next actor unknown` pass. |
| 11 | Read-only | PASS | In the fresh clone: install, then `git status` empty (`01`). Then start, and fetch all 61 `/files/` hrefs, 35 unique. All returned `HTTP 200: 61` and `Not byte-identical: 0` (`05`). Pages `/`, `/work-items/002` and `/work-items/003` were fetched (`06`), and `/` and `/work-items/002` were rendered (`10`). The before/after listing of every file under `docs/work-items` with size and mtime is identical (`06`, compared by diff). After stop, `git status --porcelain` was empty, and the only ignored entries were `tools/dashboard/.angular/`, `dist/` and `node_modules/` (`13`). `/work-items/001` wasn't opened, but it uses the same `index.html` and the same GET `/api/work-items`, which was fetched many times. Supporting earlier evidence (not this run): the orchestrator's install → start → 35 links → stop → empty `git status` in the real working copy. |
| 12 | Offline | PARTIAL | `03-start.log`: started with stdin `/dev/null`, dead-proxy variables and `npm_config_offline=true`. The build finished (`Application bundle generation complete. [2.228 seconds]`) and `Dashboard at http://127.0.0.1:8765/` appeared after about 6.5 s, with `Prompt or question in log: none`. `angular.json` has `"analytics": false`. `04-external-references.txt`: no URLs in the built HTML or CSS. The JS contains only W3C namespace strings, an `angular.dev` documentation link, and `http://fake` (an internal URL base), none of which are loaded resources. All content comes from local files. Not exercised: a truly disconnected network, and a side-by-side comparison of content with and without the network. |
| 13 | Read time | PASS | The overview and details DOM both show `Read at 2026-11-28 08:18`, rendered in the 08:18 step. In step 4 the API gave `"readAt":"2026-11-28 08:14"`, with the response `Date: Sat, 28 Nov 2026 07:14:42 GMT`, which is 08:14 local time (+0100). The format is `YYYY-MM-DD HH:MM`. |
| 14 | Prose-only decisions | PASS | 001 code review, verification and product review each show `not in a structured record` with `href` `/files/001/status.md` (`04-api.json`, overview DOM, screenshot). The link returns 200 and is byte-identical. |
| 15 | Build, start and open | PARTIAL | Exercised: `npm start --prefix tools/dashboard` from the repository root built without errors and printed `Dashboard at http://127.0.0.1:8765/` (`03-start.log`). `/` renders the dashboard of criteria 1–14 (`10-overview-dom.html`, PNG). Opening `/work-items/002` directly returns `200`, `text/html` (`06`) and renders 002's details page (`10-details-002-dom.html`). A direct load is equivalent to a refresh, since both are a full GET of the same address. After stopping, the address doesn't answer: curl `http_code: 000`, exit 7, no LISTENING socket (`12-stop.txt`). Not exercised: stopping with Ctrl+C. The run used `taskkill /F`. The unit test `serves the real repo, then stops on SIGINT` passed (`02-test.log`), which supports the SIGINT path but isn't a console Ctrl+C. The browser back button wasn't pressed either. The DOM shows a back link, `<a routerlink="/" href="/">← All work items</a>`. |
| 16 | This machine only | PASS | `09-binding.txt`: the only listener is `127.0.0.1:8765 … LISTENING 3280`, with no `0.0.0.0` or `[::]` listener. Requests to `http://192.168.1.18:8765/`, `http://172.31.32.1:8765/` and `http://172.28.160.1:8765/` all got `http_code: 000`, curl exit 7 (connection failed). The unit test `server binds to 127.0.0.1 only` passed. |
| 17 | Only work-item files served | PASS | `06-http.txt`: the report returns 200, and `cmp` with disk exits 0. `/files/../CLAUDE.md` and `/files/../../CLAUDE.md` return `404 Not Found`, sent with `--path-as-is`. So do `%2e%2e`, `..%2f`, `..%5C`, `002/../../`, `/files/002/` and `/files/`, and none of them contains `# CLAUDE.md`. `POST /api/work-items` returns `405 Method Not Allowed` with `Allow: GET`, and so do PUT, DELETE, HEAD, OPTIONS and `POST /files/002/status.md`. After those requests, `git status` was empty and the file listing (size and mtime) was identical. |
| 18 | Port in use | PASS | `11-port-in-use.txt`: with PID 3280 on 8765, `npm start` printed `Port 8765 is in use; try --port <another port>` and returned `exit code: 1 (5 s)`. Then `-- --port 9000` printed `Dashboard at http://127.0.0.1:9000/` (`11-port-9000.log`), the API on 9000 answered `200`, and the server listened on `127.0.0.1:9000`. Attempt 1 independently confirms the message against a server the run didn't start (PID 20176). Its exit code wasn't captured. |

## 3. Other checks

- **Test suite** (`02-test.log`): `tests 85`, `pass 85`, `fail 0`, `skipped 0`. This matches the earlier orchestrator run (85/85).
- **Links:** every `/files/` href in the API was fetched: 61 references, 35 unique, all `200 text/plain; charset=utf-8`, all byte-identical to disk (`05-links.txt`). Directory links in the evidence (001's runs `A` and `B`) correctly have `href: null` instead of a broken link.
- **External references:** none in the built HTML or CSS. Nothing in the JS is fetched (`04-external-references.txt`). No web fonts: `styles.css` uses `system-ui, sans-serif`.
- **HTTP behavior:**
  - `/work-items/002/extra`, `/nope` and `/api/nope` return `404`.
  - The API is served with `Cache-Control: no-store`, and the index with `no-cache`.
  - `/files/` responses are served as `text/plain`, so Markdown appears exactly as written, as specified.
- **Proposed defaults spot-checked against the data:**
  - Work items are listed in ascending order of three-digit names.
  - At stage `6. Code review`, 003 shows `none` for code review, verification and product review. That is correct by the rule: with no feedback files, `not in a structured record` applies only to gates the stage is past.
  - 001 at `10. Monitor` correctly shows `not in a structured record`.
  - 002's latest code review is `b1b5c98`, the decision linked last in the Evidence table.
  - Spec-review history is ordered: 002 shows v1 and v2 changes requested, then v3 approved. 003 shows v1–v3 changes requested, then v4 approved.
  - 003's short next actor is the first sentence and correctly ignores the periods inside the code span.
- **`.gitignore`** at the candidate holds exactly `tools/dashboard/node_modules/`, `tools/dashboard/dist/` and `tools/dashboard/.angular/`. Step 13 confirms all three are ignored.
- **Architecture:** Angular `22.3.0` (`ng-version="22.3.0"` in the DOM) with standalone components, and Express `^5.3.0`. There is no component library in `package.json`.

## 4. Defects and risks

No defect blocks verification.

1. **Raw Markdown backticks in the details Evidence table** (low, cosmetic, non-blocking). The *Workflow revision* column shows `` skill at `74c272b` `` and `` skill at `b1b5c98` `` with literal backticks (`10-details-002-dom.html`, visible in `10-details-002.png`). The *Evidence* column renders inline code for the same notation, so the table is inconsistent. The spec puts rendering Markdown *files* out of scope, not table cells, so this isn't a spec violation. It slightly hurts readability.
2. **Overview evidence cells are unlinked for every current work item** (low, spec-conformant, non-blocking). Under the rule "linked to that row's first evidence link", none of the current items has a link in its last row: 001 and 002 end in `9. Ship`, which holds only a tag, and 003 ends in `5. Implementation`. So all three cells are plain text (`"href": null`). Example 1 says "Each evidence summary links to the latest evidence file", which today's data can't satisfy. In practice the overview never gives a one-click path to evidence, and the requester must open the details page. The product review should judge whether that is acceptable.
3. **Layout at a glance** (observation). At 1600×900 the overview fits on one screen, with all nine columns and three rows visible and readable (`10-overview.png`). The table is capped at about 80 rem, so the gate cells wrap to two or three lines, for example `not in a / structured / record`. 003's short next actor is a long first sentence that includes a code span, which is correct by the rule. On the details page the *Date* column wraps to `2026-` / `11-27`. Nothing is truncated or hidden, and inline code is rendered in the overview and details text.
4. **Install scripts not run** (low risk, observation). npm 11.19 warned that 4 packages' install scripts (`esbuild`, `@parcel/watcher`, `lmdb`, `msgpackr-extract`) aren't covered by `allowScripts` (`01-install.log`). The build and server still worked. Watch for this if the toolchain changes.

## 5. Executor slips

1. **Step 6, HEAD row body length.** curl with `-I -o body` wrote the header block (234 bytes) into the body file. The appended re-run shows `status=405 size_download=0` and the headers `405 Method Not Allowed`, `Allow: GET`. No effect on AC17: the status code and `Allow` header were correct in both recordings.
2. **Steps 4 and 11, "exit code: 0" from an echo.** In step 4 the re-run gives curl exit `0` for `/`, and the 200 response and HTML body are recorded anyway. In step 11 the 9000 check printed `200`, which requires a completed transfer. The step 11 port-in-use exit code (`exit code: 1 (5 s)`) is a separate line and not affected. No effect on any verdict.
3. **Step 7, line-ending display.** Git Bash `grep` hid the CR. The CRLF count (51/51 before and after) and the appended byte check (`"…5. Implementation (not started)\r\n"`) show the edit kept CRLF. After the restore, `git status` was empty. No effect on AC6.
4. **Step 8 took three tries; the third is the recorded one.** Tries 1 and 2 were cleaned up and `git status` was clean after each. In try 3, the `CRLF 0` count was wrong because `$(printf '\r')` is empty in Git Bash. The appended node byte check confirms the 005 copy had `CRLF: 50  LF: 50`, the same line endings as real records. No effect on AC10. If anything, it shows CRLF records parse correctly, since 005's title and stage came out right.
5. **Step 9, French `ipconfig`.** The grep matched `Adresse IPv4` and found three non-loopback addresses, all of which refused connections. No effect on AC16.

The executor also didn't record attempt 1's exit code. AC18's exit status comes from step 11 instead, so this has no effect.

## 6. Summary

- **Counts:** 14 PASS, 4 PARTIAL (AC4, AC12, AC15 and, by the strict reading, none other), 0 FAIL.

  Correction to that line: the PARTIALs are AC4, AC12 and AC15, so the counts are **15 PASS, 3 PARTIAL, 0 FAIL**.
- **Manual confirmation that remains for the product review:**
  1. **AC15, Ctrl+C.** In a real terminal, run `npm start --prefix tools/dashboard`, press Ctrl+C, and confirm that the command ends and `http://127.0.0.1:8765/` no longer answers.
  2. **AC15 and Example 2, back button.** In a real browser, open the overview, click `002`, and press the browser's back button. Confirm that it returns to the overview. The in-page `← All work items` link exists, but neither was clicked.
  3. **AC12, offline.** With the network actually disconnected (Wi-Fi off or cable out), run `npm start --prefix tools/dashboard`. Confirm that the build completes without a prompt and that the overview and `/work-items/002` show the same content as when connected.
  4. **AC4, no decision yet.** The current repository can't show this, because every work item has an approved spec. To confirm the rendered text, create a scratch work item with a `spec-v1.md` and a `status.md` that has no Approval table. Check that its spec-review cell reads `no decision yet (latest: spec-v1)`, then delete it. Otherwise, accept the passing unit test as sufficient.
  5. **Optional, at a glance.** Judge whether the unlinked overview evidence cells (defect 2) and the raw backticks in *Workflow revision* (defect 1) are acceptable.
- **Recommendation:** **approve verification.** Every criterion that was exercised passed, with byte-level, HTTP-level and rendered-DOM evidence from a fresh clone at the candidate. The three PARTIALs come from the known environment limits (console Ctrl+C, a physically disconnected network, the back button) and from 003's data having moved past the AC4 precondition. None indicates a fault. The two low-severity cosmetic and spec-ambiguity observations don't justify a change request, and the product review can take them up.
