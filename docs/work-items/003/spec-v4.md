# 003 — Specification v4: Local work-item dashboard

- **Work item:** 003 ([idea](idea.md), [status](status.md))
- **Revision:** v4. Supersedes [spec-v3.md](spec-v3.md) after [review-v3.md](review-v3.md).
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v3

1. **Open question 3 answered: (c), a framework app with an Angular front end.** Both are now decisions. Removed:
   - the default that the server uses only Node's built-in modules with no web framework;
   - the (b) default of a `package.json` holding only `typescript` and `@types/node`, with `npm run check`.

   Reason: review-v3, "3- c. Use angular."
2. **New proposed architecture.** The front end is an Angular single-page app. The server is a small Express server in TypeScript.
   - The server serves the built app, a JSON endpoint `/api/work-items`, and the work-item files.
   - Everything is one npm package in `tools/dashboard/`.

   Reason: option (c) in v3 was described as "a Node web framework for the server and an Angular front end built with its CLI". Express is the Node framework Angular's own server tooling uses. The specific choices are reviewable.
3. **Start command now builds first.** `npm start --prefix tools/dashboard` builds the Angular app, then starts the server. In criterion 15, "the build finishes with no errors" replaces `npm run check`. Reason: option (c) includes "a build step before each run"; one command keeps starting it simple.
4. **The details view is now its own page.** It lives at an address such as `/work-items/002` instead of expanding in place. Example 2 and criteria 7 to 9 are reworded. Reason: Angular routing gives each work item its own address and makes the browser's back button work.
5. **Files moved under `/files/`.** For example, `/files/002/verification/round-2/report.md`. Criterion 17 is updated to match. Reason: keeps file addresses apart from the app's page addresses.
6. **Offline default extended.** Angular CLI usage analytics are turned off in the project, and the app loads no web fonts or CDN files. Criterion 12 now covers the build too. Reason: the Angular CLI can ask about analytics and send them, which would pause the start command and contact the internet.
7. **More ignored files.** `.gitignore` now covers the build output and cache (`dist/`, `.angular/`) as well as `node_modules/`. Criterion 11 now includes the build. Reason: Angular writes these on every build.
8. **Scope updated.**
   - In scope item 5 names Angular and Express.
   - Out of scope adds server-side rendering, live reload for everyday use, and UI component libraries such as Angular Material.

   Reason: these features sit next to an Angular app, and someone might assume they come with it.

## Intended user

The requester, working on this repository on their own machine. They want to see in one place where every work item stands (its stage, who acts next, which review decisions have been made, and where the evidence is) so they can choose what to do next without reading each `status.md`.

## Example input and output

The input is always the current content of `docs/work-items/`. The examples use the repository as it is today, with 003 at spec review.

### Example 1: overview of all work items

**Input**
- The requester has run `npm install --prefix tools/dashboard` once. They now run `npm start --prefix tools/dashboard` from the repository root.
- It builds the Angular app, then prints `Dashboard at http://127.0.0.1:8765/`. The requester opens that address.
- `docs/work-items/` holds 001, 002 and 003.
  - 002's `status.md` has stage `10. Monitor`, next actor beginning "requester. Use `/gate` at real code-review…", an approval of spec-v3, and `/gate` feedback files for code review, verification and product review.
  - 003's `status.md` has stage `4. Spec review` and no approval.

**Output** (one row per work item; the layout is proposed)

| # | Title | Stage | Next actor | Spec review | Code review | Verification | Product review | Evidence |
|---|---|---|---|---|---|---|---|---|
| 001 | `/spec`, request → reviewable specification | 10. Monitor | requester. | spec-v2 approved, 2026-11-27 | not in a structured record | not in a structured record | not in a structured record | 14 rows; latest: 9. Ship |
| 002 | Gate feedback recorded on the work item, linked to commits | 10. Monitor | requester. | spec-v3 approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | 18 rows; latest: 9. Ship |
| 003 | Local work-item dashboard | 4. Spec review | requester: review spec-v4, then … | no decision yet (latest: spec-v4) | none | none | none | 9 rows; latest: 3. Specification |

Each work-item number links to its details page. Each evidence summary links to the latest evidence file. The page header says `Read at 2026-11-27 14:05`.

### Example 2: details of one work item

**Input**
The requester clicks 002, which opens `http://127.0.0.1:8765/work-items/002`.

**Output**
- The full next-actor text, and a link to 002's `status.md`.
- Every recorded decision per gate, in order. For verification: `74c272b` changes requested, then `b1b5c98` approved. Each one links to its feedback file, for example `/files/002/feedback/verification-74c272b.md`.
- 002's whole Evidence table, with each link working. For example, `verification/round-2/report.md` opens the report as plain text.
- The browser's back button returns to the overview.

### Example 3: a decision that exists only as prose (001)

**Input**
001's `status.md` says "Code review (fix round): commit `08db389` approved by the requester on 2026-11-27", but 001 has no `/gate` feedback file.

**Output**
Code review shows `not in a structured record`, with a link to 001's `status.md`. Verification and product review show the same.

### Example 4: an incomplete work item

**Input**
`docs/work-items/004/` exists with an `idea.md` but no `status.md`.

**Output**
004 is still listed, with stage `unknown`, next actor `unknown`, and the note `status.md missing`. The other rows are unaffected.

### Example 5: refreshing after a change

**Input**
The page is open. `/spec 003 approve v4` then changes 003's stage to `5. Implementation (not started)`, and the requester refreshes the browser. The server is not restarted, and the app is not rebuilt.

**Output**
003 shows stage `5. Implementation (not started)` and spec review `spec-v4 approved, 2026-11-27`.

## Scope

### In scope
1. A read-only overview of every work item in `docs/work-items/`.
2. For each work item: title, stage, next actor, the latest review decision at each gate, and its evidence with links.
3. A details page per work item: full next-actor text, every recorded decision, the whole Evidence table.
4. Reading the records as they exist today (001's and 002's formats), and showing `unknown` for anything missing.
5. A small local web app in TypeScript: an Angular front end and an Express server. Refreshing the browser shows the current state of `docs/work-items/`.

### Out of scope
- Changing anything from the dashboard: approving, recording feedback, running `/spec` or `/gate`, editing status.
- Backfilling 001 with `/gate` feedback files, or changing the format of `status.md` or of the `/spec` and `/gate` skills.
- Filtering, searching, sorting by column, charts, and history over time.
- Updating the page while files change without a browser refresh, and notifications.
- Hosting, sharing or accessing the dashboard from another machine.
- Running the server as a background service or starting it at login.
- Authentication, user accounts and HTTPS.
- Rendering Markdown evidence files as formatted HTML.
- Server-side rendering, and live reload (`ng serve`) as the way the requester runs the dashboard.
- UI component libraries such as Angular Material.
- Ship and monitoring details beyond what the stage and next actor say (for example tag names).
- Showing review decisions for work items in other repositories.

## Decisions

- **[Decided]** The dashboard is small and local. *(source: request: "a small local dashboard")*
- **[Decided]** It shows every work item. *(source: request: "every work item's")*
- **[Decided]** For each work item it shows the stage, the next actor, the review decisions and the evidence. *(source: request: "stage, next actor, review decisions and evidence")*
- **[Decided]** These are visible at a glance, so the requester doesn't have to open each `status.md`. *(source: request: "at a glance, so I can see where things stand without opening each status.md")*
- **[Decided]** The dashboard is a small local web server, and refreshing the browser shows the current state. *(source: review-v1: "1- c", option (c) of open question 1)*
- **[Decided]** A review decision recorded only as prose in `status.md`, with no structured record, is shown as `not in a structured record`, with a link to that `status.md`. It is not extracted from the text. *(source: review-v1: "2- a", option (a) of open question 2)*
- **[Decided]** The dashboard is built as a TypeScript app, not in Java. *(source: review-v2: "Let's build a typescript app, java seems too much")*
- **[Decided]** It is a framework app with a front end built with Angular. *(source: review-v3: "3- c. Use angular.", option (c) of open question 3)*

## Proposed defaults

- **[Proposed]** A work item is a directory in `docs/work-items/` whose name is exactly three digits, the same rule `/spec` uses. Work items are listed in ascending number order. Reason: matches the existing convention.
- **[Proposed]** The dashboard never creates, changes or deletes anything under `docs/work-items/`. Reason: the request asks only to show; the records stay owned by `/spec`, `/gate` and the requester.
- **[Proposed]** Title, stage and next actor come from the `Title`, `Current stage` and `Next actor` header lines of `status.md`. A missing line shows `unknown`. A missing or unreadable `status.md` lists the work item with `unknown` values and the note `status.md missing` or `status.md unreadable`. Reason: the repository rule is to write `unknown` rather than guess, and "every work item" means none is silently left out.
- **[Proposed]** The overview shows the next actor's first sentence; the details page shows the full text. Reason: 002's next actor is a paragraph, which would make the row unreadable at a glance.
- **[Proposed]** Review decisions are shown for four gates: spec review, code review, verification and product review.
  - Spec review comes from the *Approval* tables in `status.md` (approved revision and date) and from the `review-vK.md` files (changes requested).
  - The other three come from `/gate` feedback files in `feedback/`, using each round's `Outcome:` line.
  - The overview shows the latest decision per gate. Latest means the one whose file is linked last in the Evidence table; within one file, the highest round.
  - A gate with no decision shows `none`. For spec review, when the latest revision has no decision yet, it shows `no decision yet (latest: spec-vK)`.
  - If an approved revision is not the latest, it shows `spec-vK approved; spec-vM newer, not approved`.
  - When a work item has no feedback files, a gate shows `not in a structured record` (the decided rule above) if its stage is past that gate, and `none` otherwise.

  Reason: these are the gates whose decisions the repository records; the latest decision is what tells the requester where things stand. The last point separates "not reached yet" from "reached, but not recorded by `/gate`".
- **[Proposed]** The overview's evidence cell shows the number of rows in the Evidence table and the stage of the last row, linked to that row's first evidence link. The details page shows the whole Evidence table with working links. Reason: 18 rows don't fit "at a glance", but nothing is hidden.
- **[Proposed]** Each work item's details are on their own page, `/work-items/NNN`, reached from the overview. The browser's back button returns to the overview. Reason: Angular routing gives each work item its own address.
- **[Proposed]** Links to work-item files (`status.md`, feedback files, evidence files) are served as plain text at `/files/<path inside docs/work-items>`, for example `/files/002/verification/round-2/report.md`. Reason: a page served over HTTP can't open local files directly; plain text shows the files exactly as written; the `/files/` prefix keeps them apart from page addresses.
- **[Proposed]** The server serves only the built app, `/api/work-items`, and files inside `docs/work-items/`. Any other file path, including paths that try to leave that folder (such as `/files/../CLAUDE.md`), gets "404 Not Found". It answers only GET requests. Reason: the dashboard needs nothing else, and a server shouldn't expose the rest of the machine.
- **[Proposed]** The server listens on `127.0.0.1` only, so other machines can't reach it. Reason: "local", and sharing is out of scope.
- **[Proposed]** Architecture: one npm package in `tools/dashboard/` holding two parts.
  - **Front end:** an Angular single-page app, created with the Angular CLI on the current stable Angular release, using standalone components. Its styles are its own CSS, with no component library.
  - **Server:** a small Express server in TypeScript, running on Node (24.21.0 is installed here).
  - When the page loads, the app asks `/api/work-items` for the data, and the server reads `docs/work-items/` to answer.

  Reason: option (c) in v3 named "a Node web framework for the server and an Angular front end built with its CLI". Express is the Node framework Angular's own server tooling uses. No component library keeps the app small.
- **[Proposed]** Commands, run from the repository root:
  - `npm install --prefix tools/dashboard` installs the dependencies once (this needs the network that one time).
  - `npm start --prefix tools/dashboard` builds the Angular app, then starts the server. It uses port 8765 by default, and `-- --port N` changes it.
  - On start it prints `Dashboard at http://127.0.0.1:8765/` and runs until Ctrl+C.
  - If the port is in use, it prints `Port 8765 is in use; try --port <another port>` and exits with a non-zero status.

  Reason: one command to start, as in v3. Port 8080 is avoided because Spring applications commonly use it, and 4200 because `ng serve` uses it.
- **[Proposed]** `.gitignore` covers `tools/dashboard/node_modules/`, `tools/dashboard/dist/` and `tools/dashboard/.angular/`. Reason: these are installed or generated, and committing them would go stale.
- **[Proposed]** The server reads the work items on every request to `/api/work-items` and keeps nothing between requests. Reason: this is what makes a browser refresh show the current state without restarting or rebuilding.
- **[Proposed]** After `npm install`, the dashboard builds and works with no network connection. Angular CLI analytics are turned off in the project. The app loads nothing from the internet: no web fonts and no CDN files. Reason: one reading of "local", and an analytics prompt would pause the start command.
- **[Proposed]** Each page states when the server read the work items, for example `Read at 2026-11-27 14:05`. Reason: a tab left open goes stale, and the requester needs to see how old it is.

## Acceptance criteria

1. **Every work item listed.** Given `docs/work-items/` holds 001, 002 and 003, each with a `status.md`, when the requester displays the dashboard, then it shows exactly one entry for each of 001, 002 and 003, and no other entries.
2. **Stage and next actor.** Given 002's `status.md` says `Current stage: 10. Monitor` and its next actor starts with "requester.", when the dashboard is displayed, then 002's entry shows the stage `10. Monitor` and the next actor "requester." without the requester opening any file.
3. **Spec review decision.** Given 002's *Approval* table records `spec-v3` approved on 2026-11-27, when the dashboard is displayed, then 002's entry shows that spec-v3 was approved on 2026-11-27.
4. **No decision yet.** Given 003's `status.md` has no approval record, when the dashboard is displayed, then 003's entry shows that no spec review decision has been recorded.
5. **Evidence reachable.** Given 002's Evidence table links `verification/round-2/report.md`, when the requester follows that evidence from the dashboard, then the report's content is shown.
6. **Current after a browser refresh.** Given the dashboard is open in the browser and the server is running, when 003's `status.md` stage changes to `5. Implementation (not started)` and the requester refreshes the browser without restarting the server, then 003 shows stage `5. Implementation (not started)`.
7. **[Proposed] Latest gate decision.** Given 002 has verification decisions `74c272b` changes requested and then `b1b5c98` approved, when the dashboard is displayed, then 002's overview row shows verification `b1b5c98` approved. Its details page, `/work-items/002`, shows both decisions in that order, each linked to its feedback file.
8. **[Proposed] One row and first sentence.** Given the three work items above, when the dashboard is displayed, then each work item's summary is one row in work-item order, and 002's next-actor cell shows only "requester.". The full text appears on its details page.
9. **[Proposed] Evidence summary.** Given 002's Evidence table has 18 rows and the last is `9. Ship`, when the dashboard is displayed, then the overview shows `18 rows; latest: 9. Ship`, and 002's details page lists all 18 rows.
10. **[Proposed] Missing data.**
    - Given `docs/work-items/004/` has no `status.md`, when the dashboard is displayed, then 004 is listed with stage `unknown`, next actor `unknown` and the note `status.md missing`, and 001 to 003 are shown as before.
    - Given a work item's `status.md` has no `Next actor` line, then its next actor shows `unknown`.
11. **[Proposed] Read-only.** Given a clean working tree, when the requester installs the dependencies, starts the dashboard (which builds it), opens every dashboard page and evidence link, and stops the server, then `git status --porcelain` prints nothing.
12. **[Proposed] Offline.** Given the dependencies are installed and the network is disconnected, when the requester runs `npm start --prefix tools/dashboard`, then the build finishes without prompting, and the dashboard shows the same content as with the network connected.
13. **[Proposed] Read time.** Given the requester loads the dashboard at a known time, when the page is displayed, then it shows that date and time as `Read at YYYY-MM-DD HH:MM`.
14. **Prose-only decisions.** Given 001 has no `/gate` feedback files and its stage is `10. Monitor`, when the dashboard is displayed, then 001's code review, verification and product review each show `not in a structured record`, with a link to 001's `status.md`.
15. **[Proposed] Build, start and open.**
    - Given a clean checkout where `npm install --prefix tools/dashboard` has been run, when the requester runs `npm start --prefix tools/dashboard` from the repository root with no Claude session, then the Angular build finishes with no errors and the command prints `Dashboard at http://127.0.0.1:8765/`.
    - Opening that address in a browser shows the dashboard of criteria 1 to 14.
    - Opening `http://127.0.0.1:8765/work-items/002` directly, or refreshing it, shows 002's details page.
    - Pressing Ctrl+C stops the server, and the address no longer answers.
16. **[Proposed] This machine only.** Given the server is running, when `http://127.0.0.1:8765/` is requested, then the dashboard is returned. When the same port is requested at the machine's network address (for example `http://192.168.1.20:8765/`), the connection fails.
17. **[Proposed] Only work-item files served.** Given the server is running:
    - `/files/002/verification/round-2/report.md` returns that file's text, the same bytes as on disk.
    - `/files/../CLAUDE.md` and `/files/../../CLAUDE.md` return "404 Not Found".
    - A POST to `/api/work-items` is refused, and nothing on disk changes.
18. **[Proposed] Port in use.** Given another program is listening on port 8765, when the requester runs `npm start --prefix tools/dashboard`, then it prints `Port 8765 is in use; try --port <another port>` and exits with a non-zero status. Running `npm start --prefix tools/dashboard -- --port 9000` then prints `Dashboard at http://127.0.0.1:9000/`.

## Open questions

None.
