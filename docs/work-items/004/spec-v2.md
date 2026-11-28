# 004 — Specification v2: Dashboard UX/UI refresh and rendered Markdown

- **Work item:** 004 ([idea](idea.md), [status](status.md))
- **Revision:** v2. Supersedes [spec-v1.md](spec-v1.md) after [review-v1.md](review-v1.md).
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-28
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v1

1. **The look follows the requester's reference page, not a generic reading of "industry standard".** The reference is described under *Reference design* below, so this spec stands on its own; the page itself is a private claude.ai artifact. Reason: review-v1, "Make the dashboard look and work like https://claude.ai/artifact/59RjCc6gjbBTWsYWxHKZJG". This replaces v1's proposed list of GitHub/Linear-style traits, including the header bar and the fixed table header.
2. **Open question 2 is answered: quick filters by stage and by who acts next.** This reverses v1's proposed answer (a), "presentation only", which the approval of spec-v1 had accepted. Reason: review-v1, "filters by stage and by who acts next". Sorting by column and a text filter (v1 option (b)) were not asked for and are now out of scope.
3. **Open question 1 (visual foundation) is reopened, with new options and a new proposed answer: the dashboard's own CSS, without Angular Material.** The approval of spec-v1 accepted Angular Material; the reference look is not Material Design, so that choice needs the requester's review again. Acceptance criterion 15 now depends on the answer.
4. **New: a stage strip with counts** above the overview table, each station also a stage filter. New open question 3 (which stations). New acceptance criterion 17. Reason: review-v1, "a stage strip with counts".
5. **The overview's four gate columns show one status per gate** (Passed, Failed, In progress, Not started, plus Not recorded for older records), replacing v1's coloured decision chips. Acceptance criterion 7 is rewritten. New open question 5 (results for earlier commits). Reason: review-v1, "one status column per gate".
6. **New: wait times** next to who acts next, and a summary line naming the longest wait on the requester. New open question 4 (how waits are measured, since the records hold dates, not times). New acceptance criterion 20. Reason: review-v1, "wait times".
7. **The details page becomes an evidence page grouped by gate:** one card per gate with its decisions and evidence, then the other stages and the history. Acceptance criterion 8 is rewritten; new acceptance criterion 21. Reason: review-v1, "an evidence page grouped by gate".
8. **The Markdown file view is kept as specified in v1** (criteria 1 to 6 unchanged); only its styling follows the new look. Reason: review-v1, "Keep the Markdown file view."
9. **Out of scope changed:** "New data or parsing rules" is narrowed. The stage strip, who acts next, gate status and wait times are new values derived from the existing records; the records themselves and the way they are parsed don't change. Reason: the features asked for in review-v1 can't be shown otherwise.
10. **Overview order changes** from work-item number to urgency, and **inline code in the overview wraps instead of being clipped**. New acceptance criterion 22; criterion 9 gains a wrapping check. Reason: the reference orders items this way; clipping was observation 1 of the verification of `c8605d7` ([verification/report.md](verification/report.md)).

## Intended user

The requester, on this machine, checking where work items stand and reading their evidence.
- The overview should show at a glance what waits on the requester, for how long, and how each gate went.
- Opening a report, status file or feedback file should show readable formatted content, not Markdown source.

## Reference design

What the requester's reference page shows, restated so this spec can be checked without it. The reference uses invented sample data; this dashboard shows the real work items.

- **Overview, top to bottom:**
  - A large serif title, then one summary line: "Waiting on you: 2 of 11 open items. Longest wait: 0042 in Code review, 3 d."
  - A strip of stage stations in one bordered row, separated by small "›" markers. Each station shows its stage name (small, muted), its item count (large serif number) and, when any of its items wait on the requester, a solid dark badge "1 on you". Pressing a station shows only its items; pressing it again clears that filter.
  - A row of filters: a pill-shaped segmented control "All 14 · Waiting on you 2 · With Claude 6", a "Clear filters" link when a filter is on, and a legend of the gate statuses on the right.
  - A table: ID (monospace, muted), Item (title link), Stage, Next step, four gate columns (Spec review, Code review, Verification, Product review) on a slightly tinted background, and Evidence ("All evidence" link).
    - *Next step* shows a "You" (solid dark) or "Claude" (outlined) badge, the next action, and the wait ("waiting 3 d" for the requester, amber past a threshold; "for 5 h" for Claude). Shipped items show only "Shipped 27 Nov", and their titles are muted.
    - A gate cell shows a status mark and its label: Passed (green dot with a tick, muted label), Failed (red dot with a cross, red tinted pill), In progress (half-filled dot), Not started (dashed empty circle, label hidden in the wide table). Each mark except Not started links to that gate's evidence.
  - A short muted footnote explaining the marks and the amber threshold.
- **Evidence page for one item:** an "← All items" link; the ID and stage in small text; the title in large serif; "Next step: …". Then one bordered card per gate, in gate order, each with the gate name, its status mark, a one-line question ("Do the tests, checks and end-to-end runs pass on the change?"), and its evidence entries oldest first. An entry shows a status dot, a title, a monospace reference on the right, an optional detail line and a muted meta line (kind · who · date · outcome). Opening a gate's link scrolls to its card and outlines it.
- **Narrow widths:** at a page width of 1000 px or less, each table row becomes a card (ID and stage on top, then title, next step, the four gates in a 2-by-2 grid, then the evidence link), and cards fill the width in columns of at least 330 px. At 620 px or less the stage strip wraps into rows of 4.
- **Look:** neutral background and panels, thin 1-pixel borders, rounded corners, a muted grey for secondary text, colour used only for gate status and the amber wait. Serif for titles and large numbers, sans-serif for the rest, monospace for IDs and references. Tabular figures for numbers.

## Example input and output

The examples use the records as they stand while spec-v2 is under review: 001, 002 and 003 at `10. Monitor`, 004 at `4. Spec review` with next actor `requester: review spec-v2, …`, last history line dated 2026-11-28, and today being 2026-11-28. The values for 004 change as it moves through the stages.

### Example 1: overview

**Input:** the requester opens `http://127.0.0.1:8765/`.

**Output:**
- **Title and summary:** "AI Software Factory", then "Waiting on you: 1 of 1 open items. Longest wait: 004 in Spec review, today." and, in small muted text, `Read at 2026-11-28 14:05`.
- **Stage strip** (open question 3, proposed answer (a)): Specification 0 · Spec review 1 with a badge "1 on you" · Implementation 0 · Code review 0 · Verification 0 · Product review 0 · Ship 0 · Shipped 3.
- **Filters:** "All 4 · Waiting on you 1 · With Claude 0".
- **Rows, in this order:**

  | ID | Item | Stage | Next step | Spec review | Code review | Verification | Product review |
  |---|---|---|---|---|---|---|---|
  | 004 | Dashboard UX/UI refresh and rendered Markdown | Spec review | **You** review spec-v2, then `/spec 004 approve v2` or `/spec 004 <feedback>` · waiting today | In progress | Passed | Failed | Not started |
  | 003 | (003's title) | Shipped | Shipped 28 Nov | Passed | Passed | Passed | Passed |
  | 002 | (002's title) | Shipped | Shipped 27 Nov | Passed | Passed | Passed | Passed |
  | 001 | (001's title) | Shipped | Shipped 27 Nov | Passed | Not recorded | Not recorded | Not recorded |

  004's *Code review* shows Passed for `c8605d7` and *Verification* shows Failed for `c8605d7` under open question 5's proposed answer (a). Under answer (b), both would show Not started.

### Example 2: filters

**Input:** on the overview, the requester presses the *Shipped* station.

**Output:** the address becomes `/?stage=shipped`; only 001, 002 and 003 are listed; the *Shipped* station shows as pressed; a "Clear filters" link appears. Pressing *Waiting on you* as well gives `/?stage=shipped&who=you` and the message "No items match these filters." Reloading the page or going back and forward keeps the filters that the address shows. "Clear filters" returns to `/`.

### Example 3: evidence page

**Input:** on the overview, the requester clicks 002's *Verification* status.

**Output:**
- **Address:** `/work-items/002#verification`, scrolled so the *Verification* card is at the top, with an outline.
- **Header:** "← All items"; `002 · Stage: Shipped`; 002's title in large serif; "Next step: requester. Use `/gate` at real code-review, …" (the full *Next actor* text); a link to `status.md` in the file view.
- **Verification card:** status Passed, the question "Do the tests, checks and end-to-end runs pass on the change?", then, oldest first:
  - its four `7. Verification` evidence rows from 002's `status.md`, each with its evidence text and links, date and model;
  - decision "Round 1: changes requested", reference `74c272b`, dated 2026-11-27, linking to `/view/002/feedback/verification-74c272b.md`;
  - decision "Round 1: approved", reference `b1b5c98`, dated 2026-11-27, linking to `/view/002/feedback/verification-b1b5c98.md`.
- **After the four gate cards:** an *Other stages* card with the evidence rows of stages 1, 2, 3, 5 and 9, then the *History* list.

### Example 4: a rendered report

**Input:** on `/work-items/002`, the requester clicks the evidence link `verification/round-2/report.md`.

**Output:**
- **Address:** `/view/002/verification/round-2/report.md`.
- **Breadcrumb:** *AI Software Factory › 002 › verification/round-2/report.md*, with a **Raw** link to `/files/002/verification/round-2/report.md`.
- **Content:**
  - The heading "Work item 002: Verification report, round 2" shows as a title.
  - The quoted note shows as a block quote.
  - Inline code such as `b1b5c98` shows in a monospace font.
  - The integrity tables show as tables with headers and borders, not as `|` and `---` lines.

### Example 5: links inside a rendered file

**Input:** viewing `/view/002/status.md`, the requester clicks the following links:
- `[verification/round-2/report.md](verification/round-2/report.md)`
- `[idea.md](idea.md#triage)`
- a link that leaves `docs/work-items`, such as `[CLAUDE.md](../../../CLAUDE.md)` (no current status file has one, so this case is shown with a test fixture)

**Output:**
- The first opens `/view/002/verification/round-2/report.md`.
- The second opens `/view/002/idea.md` scrolled to the *Triage* heading.
- The third shows as plain text, not a link.

### Example 6: dark mode and a narrow window

**Input:** Windows is set to dark mode, and the browser window is 390 pixels wide.

**Output:**
- The pages use a dark background with light text; the gate marks keep their shapes and stay distinguishable.
- No page scrolls sideways. Each overview row is a card, and the stage strip shows in two rows.

## Scope

### In scope
1. A visual redesign of the overview, details page and file view, following the reference design.
2. A Markdown view for work-item files at `/view/<path inside docs/work-items>`, with the raw file still available at `/files/...`.
3. On the overview: a stage strip with counts, filters by stage and by who acts next, one status column per gate, wait times, and a summary line.
4. The details page reorganised as an evidence page grouped by gate.
5. Fixes for 003's known UX issues:
   - unlinked evidence cells
   - raw backticks in *Workflow revision*
   - wrapping hashes and dates
6. Dark mode and narrow-window layout.
7. Accessibility to WCAG 2.2 level AA, checked with axe-core.

### Out of scope
- Changing anything from the dashboard. It stays read-only.
- Changing the records or how `status.md`, review and feedback files are parsed. New values (stage station, who acts next, gate status, wait) are derived from what 003 already reads.
- Recording times of day in work-item records (see open question 4, option (b)).
- Sorting by column header, a text search, and filters other than stage and who acts next.
- Syntax highlighting inside code blocks, diagrams (Mermaid) and maths (KaTeX) in rendered files.
- Rendering non-Markdown files beyond plain preformatted text, and image previews.
- Live updates without a browser refresh, notifications, charts and history over time.
- Hosting, sharing or accessing the dashboard from another machine; authentication.
- A user-selectable theme or colour scheme, and a setting for the amber threshold. Only light and dark follow the system setting.
- The reference page's "Sample data" tag and sample items.

## Decisions

- **[Decided]** The dashboard's UX/UI is improved to match the industry standard *(source: request: "improve the dashboard UX/UI to match the industry standard")*.
- **[Decided]** The display of Markdown files is improved, using the best available library if one is needed *(source: request: "Improve the markdown file display by using the best library available if needed")*.
- **[Decided]** The dashboard looks and works like the requester's reference page *(source: review-v1: "Make the dashboard look and work like https://claude.ai/artifact/59RjCc6gjbBTWsYWxHKZJG")*.
- **[Decided]** The overview has a stage strip with counts *(source: review-v1: "a stage strip with counts")*.
- **[Decided]** The overview can be filtered by stage and by who acts next *(source: review-v1: "filters by stage and by who acts next")*. This answers open question 2 with option (c).
- **[Decided]** The overview has one status column per gate *(source: review-v1: "one status column per gate")*.
- **[Decided]** Wait times are shown *(source: review-v1: "wait times")*.
- **[Decided]** Each work item has an evidence page grouped by gate *(source: review-v1: "an evidence page grouped by gate")*.
- **[Decided]** The Markdown file view is kept *(source: review-v1: "Keep the Markdown file view.")*.

## Proposed defaults

- **[Proposed]** The reference design is followed as described above, with these adaptations to the real records. Reason: the reference shows invented data; these map it to what the records hold.
  - Title "AI Software Factory", as in the reference; the "Read at" time stays, in small muted text under the summary line.
  - Fonts are the operating system's own: a system serif for titles and large numbers, the system sans-serif for text, the system monospace for IDs and code. No font files are bundled or fetched. Reason: the reference uses claude.ai's own fonts, which can't be used offline here.
  - Colours are the dashboard's own light and dark tokens in the reference's roles: neutral background and panels, thin borders, muted secondary text, green, red and amber used only for status and late waits.
  - The table header is not fixed, and the page has a single vertical scroll. Reason: as in the reference; it also removes the nested scrolling noted as observation 3 of the verification of `c8605d7`.
- **[Proposed]** **Who acts next** comes from the *Next actor* line:
  - text starting with `requester` (any capitalization) → **You**, shown as a solid dark badge;
  - text starting with `Claude` → **Claude**, an outlined badge;
  - anything else, including `unknown` → **Other**, an outlined badge, with the text shown as is.
  - Items at `10. Monitor` are shipped: they show "Shipped <date>" instead of an actor, and are not counted as waiting on anyone. The date is that of the latest `9. Ship` evidence row, or the latest history line if there is none.
- **[Proposed]** **Next step** text is the *Next actor* line's first sentence, without the leading `requester`/`Claude` word and the `:` or `.` after it, with inline code shown as code and wrapping onto further lines rather than being clipped. When nothing remains (as with `requester.`), only the badge shows. On the evidence page, the full *Next actor* text is shown.
- **[Proposed]** **Gate status** for each of the four gates, in this order of precedence:
  1. **In progress:** the item's current stage is that gate's stage (`4. Spec review`, `6. Code review`, `7. Verification`, `8. Product review`).
  2. **Passed:** the gate's latest decision is approved. **Failed:** it is changes requested. (Which decisions count: open question 5.)
  3. **Not recorded:** no decision, but the item has evidence rows for that gate's stage, as with 001's code review, verification and product review, which predate `/gate`.
  4. **Not started:** none of the above.

  Each status has its own shape as well as colour (tick, cross, half-filled, dashed, and a plain outlined circle for Not recorded), so it doesn't rely on colour. Every status except Not started links to its card on the evidence page, `/work-items/NNN#<gate>`, where `<gate>` is `spec-review`, `code-review`, `verification` or `product-review`. The status's accessible name and tooltip give the decision behind it, for example "Verification: Failed, `c8605d7` changes requested, 2026-11-28".
- **[Proposed]** **Summary line:** "Waiting on you: N of M open items. Longest wait: <ID> in <station>, <wait>." Open items are those not at `10. Monitor`. The "Longest wait" part is left out when nothing waits on the requester.
- **[Proposed]** **Filters** live in the address: `stage=<station>` and `who=you` or `who=claude`. Reloading, bookmarking and the back button keep them; nothing else is stored. The *All* count includes shipped items; *Waiting on you* and *With Claude* count open items only, as in the reference. Filter buttons expose their pressed state to assistive technology.
- **[Proposed]** **Overview order:** items waiting on the requester first, longest wait first; then other open items, furthest stage first; then shipped items, latest shipped first. Ties are ordered by work-item number. Reason: the reference's order, which puts what needs the requester on top.
- **[Proposed]** **Evidence page** at `/work-items/NNN` (same address as 003's details page):
  - Header as in the reference, plus a link to the item's `status.md` in the file view.
  - Four gate cards, each listing, oldest first, the evidence rows whose stage is that gate's stage and the gate's decisions (each with its round, outcome, short hash or spec revision, date, and a link to the feedback, review or status file it comes from). A card with nothing in it says "No evidence yet. This gate has not started."
  - Then an *Other stages* card with the remaining evidence rows grouped by stage, then the *History* list. Reason: nothing 003's details page shows is lost.
  - The gate questions are the reference's: Spec review "Is the spec complete, testable and approved before any code is written?"; Code review "Does the change do what the spec says, safely and readably?"; Verification "Do the tests, checks and end-to-end runs pass on the change?"; Product review "Does the running result match what was asked for?"
- **[Proposed]** The overview's *Evidence* column shows an "All evidence" link to the item's evidence page. Reason: as in the reference; it also fixes 003's known issue that 001 and 002 had no evidence link.
- **[Proposed]** Markdown files are rendered in the browser by the Angular app, on a page at `/view/<path inside docs/work-items>`. The server keeps serving raw bytes at `/files/...` unchanged. Every dashboard link to a work-item file points to `/view/...`, and each view has a **Raw** link. Reason: the server stays simple and read-only; the exact bytes stay one click away for checking hashes.
- **[Proposed]** The rendering library is **markdown-it** with the **markdown-it-anchor** plugin, bundled into the app.
  - Why markdown-it:
    - It follows CommonMark and supports GitHub-style tables and strikethrough, which the work-item files use heavily.
    - With raw HTML turned off (its default), Markdown that contains HTML shows as text, so no file can inject markup or scripts.
    - It is widely used and actively maintained.
  - markdown-it-anchor gives headings GitHub-style IDs, so links such as `idea.md#triage` land on the right heading.
  - Alternatives considered:
    - **marked:** faster, but needs a separate sanitizer and an extension for heading IDs.
    - **remark/unified:** the most extensible, but more packages for the same result.
    - **ngx-markdown:** an Angular wrapper over marked that adds features this dashboard doesn't need.
- **[Proposed]** Links inside a rendered file are resolved relative to that file:
  - A target that resolves to a `.md` file inside `docs/work-items` opens in `/view/...`.
  - A target that resolves to any other file inside `docs/work-items` opens in `/files/...`.
  - Anchors are kept.
  - A target outside `docs/work-items`, an absolute path or a directory shows as plain text.
  - `http` and `https` links open in a new tab.

  Reason: the same rule 003 uses for evidence links, extended to the content of files.
- **[Proposed]** Non-Markdown text files (`.txt`, `.log`, `.json`) open in the same view as preformatted monospace text, with the same breadcrumb and Raw link. Reason: one consistent view; verification outputs are mostly such files.
- **[Proposed]** Inline code written with backticks shows as code wherever it appears: titles, next step, evidence and *Workflow revision*. Commit hashes and dates never break across lines. Reason: fixes 003's known issues.
- **[Proposed]** Light or dark follows the operating system (`prefers-color-scheme`), with no toggle. Reason: the common default, without adding a stored setting.
- **[Proposed]** All 003 rules stay:
  - read-only
  - `127.0.0.1` only
  - offline after install, with no web fonts or CDN files
  - the `npm start` and `npm test` commands
  - the port options and messages

  Reason: the request changes presentation, not how the dashboard runs.

## Acceptance criteria

Criteria 17 to 22 that depend on a work item's current stage or dates are checked with test fixture work items, because 004's own records change while it is built. Today's records are used where they are stable (001 to 003).

1. **[Proposed] Rendered Markdown.** Given the dashboard is running, when the requester follows 002's evidence link `verification/round-2/report.md` from `/work-items/002`, then `/view/002/verification/round-2/report.md` shows the report formatted: headings as headings, the tables as HTML tables, inline code in monospace, and no literal `|---|` or `**` markers.
2. **[Proposed] Anchors.** Given 001's evidence row links `idea.md#triage`, when the requester follows it, then `/view/001/idea.md` opens scrolled so that the *Triage* heading is at the top of the view.
3. **[Proposed] Links inside files.** Given `/view/002/status.md` is open:
   - clicking its link to `verification/round-2/report.md` opens `/view/002/verification/round-2/report.md`;
   - in a test fixture file, a link whose target is outside `docs/work-items` (for example `../../../CLAUDE.md`) shows as plain text.
4. **[Proposed] Raw still available.** Given any `/view/...` page, when the requester clicks **Raw**, then `/files/...` returns the same bytes as the file on disk.
5. **[Proposed] No HTML from files.** Given a test fixture Markdown file containing `<script>alert(1)</script>` and `<img src=x onerror=alert(1)>`, when it is viewed, then both appear as visible text, and no script runs and no image element is created.
6. **[Proposed] Text files.** Given a verification output such as `/view/003/verification/run-A/02-test.log`, when it is opened, then its text shows unchanged in a monospace block with the breadcrumb and Raw link.
7. **[Proposed] Gate status columns.** Given today's records, when the overview is displayed, then it has exactly four gate columns, *Spec review*, *Code review*, *Verification* and *Product review*, and:
   - 002 shows Passed in all four;
   - 001 shows Passed for *Spec review* and Not recorded for the other three;
   - each status shows a distinct shape as well as colour, and every status except Not started is a link to `/work-items/NNN#<gate>`;
   - with fixture work items, one at `6. Code review` shows In progress for *Code review*; one whose latest verification decision is changes requested and whose current stage is `5. Implementation` shows Failed for *Verification* (under open question 5's answer (a)) and Not started for *Product review*.
8. **[Proposed] Evidence links.** Given today's records, when the overview is displayed, then every row's *Evidence* cell is a link "All evidence" to `/work-items/NNN`, and clicking 002's *Verification* status opens `/work-items/002#verification` with the *Verification* card at the top of the view and outlined.
9. **[Proposed] Inline code and wrapping.**
   - Given 002's evidence rows whose *Workflow revision* contains `` skill at `74c272b` ``, the evidence page shows `74c272b` as code, with no backtick characters visible.
   - At a window width of 1366 pixels, no commit hash or date on the overview or evidence page is split across two lines.
   - Given a fixture work item whose next actor's first sentence is 200 characters long, the overview shows all of it, wrapped, with no ellipsis.
10. **[Proposed] Dark mode.** Given the browser reports `prefers-color-scheme: dark` (Windows dark mode, or emulation in Chrome DevTools), when any page is displayed, then the background is dark and the text light, and every gate status, badge and filter state remains distinguishable.
11. **[Proposed] Narrow window.** Given a window 390 pixels wide, when the overview, `/work-items/002` and `/view/002/status.md` are displayed, then none of them scrolls horizontally as a page, every value shown at full width is still reachable, and each overview row is shown as a card.
12. **[Proposed] Accessibility.** Given each of `/`, `/?stage=shipped`, `/work-items/002` and `/view/002/verification/round-2/report.md`, in light and in dark mode, when axe-core checks the page against WCAG 2.2 A and AA, then it reports no violations. Every link and button can also be reached with the Tab key and shows a visible focus outline, and each station and filter button reports whether it is pressed.
13. **[Proposed] Still local and offline.** Given the dependencies are installed, when the pages above load in a browser, then no request goes anywhere except `127.0.0.1`, no font file is requested, and with the network disconnected `npm start --prefix tools/dashboard` builds and shows the same pages.
14. **[Proposed] Still read-only, and 003 behaviour kept.**
    - Given a clean working tree, when the requester installs, starts, opens every page and view, and stops the dashboard, then `git status --porcelain` prints nothing.
    - 003's acceptance criteria 1 to 18 still pass, except where criteria 7 to 9 and 17 to 22 of this spec change what the overview and details page show.
15. **[Proposed] Visual foundation** (open question 1, proposed answer (b)). Given the build, when its dependencies are listed, then they include neither `@angular/material` nor `@angular/cdk`, and no page contains an element whose name starts with `mat-`.
16. **[Proposed] Tests.** Given the repository at the candidate commit, when `npm test --prefix tools/dashboard` runs, then all tests pass, including new tests for link resolution in rendered files, for criterion 5, and for the rules for who acts next, gate status, stage stations and wait times.
17. **[Proposed] Stage strip.** Given today's records, when the overview is displayed, then the strip shows the stations Specification, Spec review, Implementation, Code review, Verification, Product review, Ship and Shipped, in that order (open question 3, proposed answer (a)); *Shipped* shows 3; the counts add up to the number of work items; and a station with items waiting on the requester shows "N on you" with the right N, checked with a fixture work item at `7. Verification` whose next actor starts with `requester`.
18. **[Proposed] Filters.** Given today's records:
    - when the requester presses the *Shipped* station, then the address becomes `/?stage=shipped`, only 001, 002 and 003 are listed, and the station shows as pressed; pressing it again returns to `/` with all items listed;
    - when the requester presses *Waiting on you* with the *Shipped* station pressed, then the address is `/?stage=shipped&who=you` and "No items match these filters." is shown; "Clear filters" returns to `/`;
    - when the requester reloads `/?stage=shipped`, or goes back to it, then the same filter is applied and shown;
    - with a fixture work item whose next actor starts with `Claude`, *With Claude* lists it and its count is 1 higher than without it.
19. **[Proposed] Who acts next.** Given fixture work items whose next actors start with `requester:`, `Claude:` and `Someone else`, when the overview is displayed, then their *Next step* cells show the badges You (solid), Claude (outlined) and Other (outlined) respectively, followed by the rest of the first sentence; and 001's cell shows "Shipped 27 Nov" with no badge.
20. **[Proposed] Wait times** (open question 4, proposed answer (a)). Given fixture work items, on a day when the test runs, when the overview is displayed:
    - an item whose next actor starts with `requester` and whose last history line is dated 3 days earlier shows "waiting 3 d" in amber, and the summary line names it as the longest wait;
    - an item whose next actor starts with `requester` and whose last history line is dated today shows "waiting today", not in amber;
    - an item whose next actor starts with `Claude` and whose last history line is dated 1 day earlier shows "for 1 d", not in amber.
21. **[Proposed] Evidence page grouped by gate.** Given today's records, when `/work-items/002` is displayed, then:
    - it shows the header (ID, stage, title, full next step, link to `status.md`) and four gate cards in gate order, each with its status and question;
    - the *Verification* card lists all four `7. Verification` evidence rows and both verification decisions, `74c272b` changes requested and `b1b5c98` approved, each decision linking to its feedback file in the file view;
    - an *Other stages* card lists the evidence rows of stages 1, 2, 3, 5 and 9, and the *History* list shows all 15 history lines;
    - `/work-items/001`'s *Code review* card shows status Not recorded and lists 001's `6. Code review` evidence rows.
22. **[Proposed] Summary line and order.** Given fixture work items A (waiting on the requester, last history 3 days earlier), B (waiting on the requester, today), C (next actor Claude, at `6. Code review`), D (next actor Claude, at `5. Implementation`) and E (at `10. Monitor`), when the overview is displayed with no filter, then the rows are in the order A, B, C, D, E, and the summary line reads "Waiting on you: 2 of 4 open items. Longest wait: A in <A's station>, 3 d."

## Open questions

1\. **Visual foundation.** What should the new look be built on? The approval of spec-v1 accepted Angular Material, but the reference look is not Material Design, so this is asked again.
   - (a) **Keep Angular Material and the CDK**, restyled to the reference look. Keeps the tested keyboard and screen-reader behaviour of its table and buttons, but most of Material's own styling (toolbar, chips, table) is overridden, and the overrides can break on Material upgrades.
   - (b) **The dashboard's own CSS**, a small set of colour, spacing and type tokens like the reference's own stylesheet, on plain HTML tables, buttons and links. Removes two dependencies and matches the reference closely; keyboard and screen-reader behaviour is built by hand and checked by criterion 12.
   - (c) **Own CSS for the look, with the CDK only** where it helps with behaviour, such as focus handling. A middle way, with one dependency kept.

   [Proposed] (b), because the reference is plain HTML with its own small stylesheet, the dashboard needs no complex widgets, and criterion 12 checks accessibility either way.
3\. **Stage stations.** Which stations does the strip show, given the factory has 10 stages and the reference shows 7?
   - (a) **8 stations:** Specification (stages 1 to 3), Spec review (4), Implementation (5), Code review (6), Verification (7), Product review (8), Ship (9), Shipped (10. Monitor). Items rarely rest at stages 1 to 3, which `/spec` passes through in one step; *Ship* stays separate because it waits on the requester's release approval.
   - (b) **The reference's 7:** as (a), but *Ship* (9) is counted under *Shipped*. Closest to the reference, but an item waiting for release approval would look shipped.
   - (c) **All 10 stages**, one station each. Most exact, but three stations would almost always show 0, and the strip is cramped at narrow widths.

   [Proposed] (a), because it keeps every stage where an item waits on someone, and matches the reference everywhere else.
4\. **How waits are measured.** The records hold dates, not times of day, so waits can't be shown in hours as in the reference.
   - (a) **Whole days since the date of the item's last history line:** "today", "1 d", "3 d". A wait on the requester turns amber from 2 days. Uses the records as they are.
   - (b) **Hours, by adding the time of day** to the history lines that `/spec` and `/gate` write. Matches the reference's "waiting 5 h" and 24-hour amber rule, but changes two other tools and only works for records written after the change; better as its own work item.

   [Proposed] (a), because it needs no change to how records are written, and days are precise enough for items that wait on one person.
5\. **Gate results for an earlier commit.** When an item goes back to implementation after a failed gate, what do its later gates show until it reaches them again? Today, 004's code review approved `c8605d7` and its verification then requested changes.
   - (a) **The latest recorded decision:** 004 shows *Code review* Passed and *Verification* Failed, each naming `c8605d7` in its tooltip, until the item reaches that gate again (then In progress). The failure that sent the item back stays visible on the overview.
   - (b) **Reset to Not started:** gates after the item's current stage show Not started, and earlier results appear only on the evidence page. The overview shows only what applies to the current work, but hides why the item went back.

   [Proposed] (a), because it shows the records as they are, and a Failed gate on the overview is the clearest sign of why an item is back in implementation.
