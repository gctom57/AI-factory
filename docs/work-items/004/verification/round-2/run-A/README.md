# Verification run A: candidate 4c4d6b9 (work item 004, spec-v2)

Executor records only (no verdicts). Fresh clone in `../repo`, detached at `4c4d6b9c320171712599a5047501d0b862c0adee`. Run on 2026-11-28 between 17:24 and about 17:45 local time (+0100). Each step file ends with a "Notes" list.

## Step files
| File | Content |
|---|---|
| 00-environment.md | Clone, HEAD, status, log, node/npm, autocrlf, port check, spec-v2 blob, Chrome baseline |
| 00-ls-tree.txt | `git ls-tree -r --name-only HEAD tools/dashboard` output |
| 01-install.md | `npm ci`, status after install, `node_modules/@angular` listing, Material/CDK search |
| 01-npm-ci.log | Full `npm ci` output |
| 02-test.md | `npm test` excerpt, summary counts, suite names |
| 02-test.log | Full `npm test` output |
| 03-start.md | Background `npm start`, build output, listening PID |
| 03-start-server.log | Full step-3 server log |
| 03-start-server.exit.txt | Exit line of the step-3 npm wrapper (after the step-14 kill) |
| 03-start-time.txt | Local start time of the step-3 server |
| 03-pid.txt | Step-3 listening PID (1700) |
| 04-api.md | API headers and per-item table (stage, station, actor, nextStep, wait, shipped, gates, history count) |
| 04-api-headers.txt | Response headers of `/api/work-items` |
| 04-api-raw.json | Raw API body |
| 04-api-work-items.json | Pretty-printed API body |
| 04-table.mjs | Script that tabulates an API body |
| 05-http-matrix.md | Status codes, `cmp` of `/files` bodies, traversal attempts, POST/PUT/DELETE |
| 05-files-002-status.md | Body of `/files/002/status.md` |
| 05-files-002-round2-report.md | Body of `/files/002/verification/round-2/report.md` |
| 06-dom.md | Step 6 commands, notes, dist grep, full extraction summary |
| 06-dom.mjs | Own CDP DOM dumper/extractor (also used in steps 8 and 14) |
| 06-summary.mjs | Turns an extract JSON into dense text |
| 06-extract.json | Full step-6 extraction JSON (9 pages) |
| 06-summary.txt | Dense text of 06-extract.json |
| 06-dom.log | Full step-6 transcript |
| 06-dom-*.html | Rendered DOM (outerHTML) of the 9 step-6 pages |
| 07-unsafe-fixture.md | Fixture 900 creation, CDP results for unsafe.md and links.md, removal |
| 07-fixture.mjs | Own CDP script for the fixture views |
| 07-cdp.log | Full step-7 transcript |
| 07-dom-view-900-*.html | Rendered DOM of the two fixture views |
| 08-refresh.md | Fixtures 910-916: plan, API table, overview, filters, long-row layout, removal |
| 08-make-fixtures.mjs | Script that wrote fixtures 910-916 |
| 08-fixtures/ | Copy of the fixture files written into the clone |
| 08-api-raw.json | API body with fixtures present |
| 08-extract.json, 08-summary.txt, 08-dom.log | Overview and /work-items/913 extraction with fixtures |
| 08-dom-overview.html, 08-dom-work-items-913.html | Rendered DOM with fixtures |
| 08-extract-filters.json, 08-dom-filters.log, 08-domf-*.html | `?who=claude`, `?who=you`, `?stage=verification` with fixtures |
| 08-layout.mjs, 08-layout.log | Long-row (916) measurements at 1366, 800, 390 px |
| 08-long-row-<w>.png | Viewport screenshots for the layout measurements |
| 08-long-row-<w>-row.png | Row-clipped screenshots (offset; see 08 notes) |
| 09-screenshots.md, 09-shots.mjs, 09-shots.log | Screenshot script and per-shot colours/widths |
| 09-{light,dark}-*.png | 16 screenshots |
| 10-check-ui.md | `npm run check:ui` excerpt, summary, quoted check sources (AC7, AC9, AC12, AC17, AC18, AC20, AC21, AC22) |
| 10-check-ui.log | Full check:ui output |
| 11-cdp.md, 11-cdp.mjs, 11-cdp.log | Own CDP interaction script: 390 px metrics, filter clicks, reload/back, gate link scroll, anchor, Tab order, dark colours, network |
| 11-narrow-*.png | 390x844 screenshots of `/`, `/work-items/002`, `/view/002/status.md` |
| 11-verification-card.png | After clicking 002's Verification status |
| 11-triage.png | `/view/001/idea.md#triage` |
| 12-port-options.md | Second start on the busy port, `--port 9000` |
| 12-second-start-same-port.log | Full output of the second `npm start` |
| 12-start-9000.log, 12-start-9000.exit.txt, 12-port9000-precheck.txt | `--port 9000` server log, wrapper exit, pre-check |
| 13-this-machine-only.md | Listening address and curl to the other local addresses |
| 14-offline-start.md | Stop step-3 server; start with dead proxies and npm offline; API comparison |
| 14-offline-start.log, 14-offline-start.exit.txt | Offline-approximation server log and wrapper exit |
| 14-api-raw.json | API body from the offline-approximation server |
| 14-extract.json, 14-dom.log, 14-dom-*.html | Three pages loaded from that server |
| 15-stop-final-state.md | Stop by PID, Chrome PIDs and profiles, final `git status --porcelain` |
| cdplib.mjs | Shared CDP helper (launch own headless Chrome, load, screenshot, close) |
| rec.sh | Command-recording helper (bash -o pipefail -c, cwd, output, exit code) |
| README.md | This list |
