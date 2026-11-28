# 004 — Specification v1: Dashboard UX/UI refresh and rendered Markdown

- **Work item:** 004 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-28
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

The requester, on this machine, checking where work items stand and reading their evidence.
- The overview should show at a glance what needs attention.
- Opening a report, status file or feedback file should show readable formatted content, not Markdown source.

## Example input and output

### Example 1: overview

**Input:** the requester opens `http://127.0.0.1:8765/` with today's records (001, 002 and 003 at `10. Monitor`, 004 at `4. Spec review`).

**Output:**
- **Header bar:** the app name *Work items* and `Read at 2026-11-28 14:05`.
- **Overview table:** one row per work item, styled with the chosen visual foundation (open question 1), with the header row fixed while the table scrolls.
- **Gate cells:** each shows its decision as a chip whose colour follows the outcome, for example:
  - 002 verification: a green chip `b1b5c98 approved`
  - 001 code review: a grey chip `not in a structured record`
- **Hashes:** shown as code, never split across lines.
- **Evidence cells:** 001's cell, `14 rows; latest: 9. Ship`, is now a link. Its last row has no link, so it opens 001's details page at the Evidence section.

### Example 2: a rendered report

**Input:** on `/work-items/002`, the requester clicks the evidence link `verification/round-2/report.md`.

**Output:**
- **Address:** `/view/002/verification/round-2/report.md`.
- **Breadcrumb:** *Work items › 002 › verification/round-2/report.md*, with a **Raw** link to `/files/002/verification/round-2/report.md`.
- **Content:**
  - The heading "Work item 002: Verification report, round 2" shows as a title.
  - The quoted note shows as a block quote.
  - Inline code such as `b1b5c98` shows in a monospace font.
  - The integrity tables show as tables with headers and borders, not as `|` and `---` lines.

### Example 3: links inside a rendered file

**Input:** viewing `/view/002/status.md`, the requester clicks the following links:
- `[verification/round-2/report.md](verification/round-2/report.md)`
- `[idea.md](idea.md#triage)`
- a link that leaves `docs/work-items`, such as `[CLAUDE.md](../../../CLAUDE.md)` (no current status file has one, so this case is shown with a test fixture)

**Output:**
- The first opens `/view/002/verification/round-2/report.md`.
- The second opens `/view/002/idea.md` scrolled to the *Triage* heading.
- The third shows as plain text, not a link.

### Example 4: dark mode and a narrow window

**Input:** Windows is set to dark mode, and the browser window is 390 pixels wide.

**Output:**
- The pages use a dark background with light text.
- No page scrolls sideways. The overview table either scrolls inside its own frame or turns into one card per work item, depending on the visual foundation.

## Scope

### In scope
1. A visual redesign of the overview, details page and file view.
2. A Markdown view for work-item files at `/view/<path inside docs/work-items>`, with the raw file still available at `/files/...`.
3. Fixes for 003's known UX issues:
   - unlinked evidence cells
   - raw backticks in *Workflow revision*
   - wrapping hashes and dates
4. Dark mode and narrow-window layout.
5. Accessibility to WCAG 2.2 level AA, checked with axe-core.

### Out of scope
- Changing anything from the dashboard. It stays read-only.
- New data or parsing rules: the values shown stay as 003 defines them. Only their presentation and links change.
- Syntax highlighting inside code blocks, diagrams (Mermaid) and maths (KaTeX) in rendered files.
- Rendering non-Markdown files beyond plain preformatted text, and image previews.
- Live updates without a browser refresh, notifications, charts and history over time.
- Hosting, sharing or accessing the dashboard from another machine; authentication.
- A user-selectable theme or colour scheme. Only light and dark follow the system setting.

## Decisions

- **[Decided]** The dashboard's UX/UI is improved to match the industry standard *(source: request: "improve the dashboard UX/UI to match the industry standard")*.
- **[Decided]** The display of Markdown files is improved, using the best available library if one is needed *(source: request: "Improve the markdown file display by using the best library available if needed")*.

## Proposed defaults

- **[Proposed]** "Industry standard" is read as the conventions shared by current dashboard and developer tools, such as GitHub, GitLab, Linear and Grafana. Concretely:
  - a header bar
  - consistent spacing and type scale
  - status chips with colour plus text, never colour alone
  - a fixed table header
  - visible keyboard focus
  - dark mode following the system
  - layouts that work on narrow windows
  - WCAG 2.2 AA contrast

  Reason: the request names no product to copy. These are the shared, checkable traits.
- **[Proposed]** Markdown files are rendered in the browser by the Angular app, on a new page at `/view/<path inside docs/work-items>`. The server keeps serving raw bytes at `/files/...` unchanged. Every dashboard link to a work-item file points to `/view/...`, and each view has a **Raw** link. Reason: the server stays simple and read-only; the exact bytes stay one click away for checking hashes.
- **[Proposed]** The rendering library is **markdown-it** with the **markdown-it-anchor** plugin, using its current releases at implementation time and bundled into the app.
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
- **[Proposed]** Decision chip colours:
  - approved: green
  - changes requested: amber
  - `none`, `no decision yet` and `not in a structured record`: neutral grey
  - `unknown`: red

  The chip always contains the decision text. Reason: the requester's eye goes first to what is waiting or broken; text keeps it readable without colour.
- **[Proposed]** The overview's evidence cell links to the last evidence row's first link, as in 003. When that row has no link, it links to the work item's details page at its Evidence section (`/work-items/NNN#evidence`). Reason: fixes 003's known issue that 001 and 002 had no link.
- **[Proposed]** Inline code written with backticks shows as code wherever it appears: titles, next actor, evidence and *Workflow revision*. Commit hashes and dates never break across lines. Reason: fixes 003's known issues.
- **[Proposed]** Light or dark follows the operating system (`prefers-color-scheme`), with no toggle. Reason: the common default in developer tools, without adding a stored setting.
- **[Proposed]** All 003 rules stay:
  - read-only
  - `127.0.0.1` only
  - offline after install, with no web fonts or CDN files, so any font or icon set is bundled
  - the `npm start` and `npm test` commands
  - the port options and messages

  Reason: the request changes presentation, not how the dashboard runs.

## Acceptance criteria

1. **[Proposed] Rendered Markdown.** Given the dashboard is running, when the requester follows 002's evidence link `verification/round-2/report.md` from `/work-items/002`, then `/view/002/verification/round-2/report.md` shows the report formatted: headings as headings, the tables as HTML tables, inline code in monospace, and no literal `|---|` or `**` markers.
2. **[Proposed] Anchors.** Given 001's evidence row links `idea.md#triage`, when the requester follows it, then `/view/001/idea.md` opens scrolled so that the *Triage* heading is at the top of the view.
3. **[Proposed] Links inside files.** Given `/view/002/status.md` is open:
   - clicking its link to `verification/round-2/report.md` opens `/view/002/verification/round-2/report.md`;
   - in a test fixture file, a link whose target is outside `docs/work-items` (for example `../../../CLAUDE.md`) shows as plain text.
4. **[Proposed] Raw still available.** Given any `/view/...` page, when the requester clicks **Raw**, then `/files/...` returns the same bytes as the file on disk.
5. **[Proposed] No HTML from files.** Given a test fixture Markdown file containing `<script>alert(1)</script>` and `<img src=x onerror=alert(1)>`, when it is viewed, then both appear as visible text, and no script runs and no image element is created.
6. **[Proposed] Text files.** Given a verification output such as `/view/003/verification/run-A/02-test.log`, when it is opened, then its text shows unchanged in a monospace block with the breadcrumb and Raw link.
7. **[Proposed] Decision chips.** Given today's records, when the overview is displayed, then:
   - 002's verification cell shows `b1b5c98 approved` in a green chip;
   - 001's code review cell shows `not in a structured record` in a grey chip;
   - a `changes requested` decision shows in an amber chip, checked on 002's details page, where the verification decision for `74c272b` is `changes requested`.
8. **[Proposed] Evidence cell always linked.** Given 001's last evidence row has no link, when the overview is displayed, then 001's evidence cell is a link to `/work-items/001#evidence`, which opens with the Evidence section at the top.
9. **[Proposed] Inline code and wrapping.**
   - Given 002's evidence rows whose *Workflow revision* contains `` skill at `74c272b` ``, the details page shows `74c272b` as code, with no backtick characters visible.
   - At a window width of 1366 pixels, no commit hash or date on the overview or details page is split across two lines.
10. **[Proposed] Dark mode.** Given the browser reports `prefers-color-scheme: dark` (Windows dark mode, or emulation in Chrome DevTools), when any page is displayed, then the background is dark and the text light, and every chip remains distinguishable.
11. **[Proposed] Narrow window.** Given a window 390 pixels wide, when the overview, `/work-items/002` and `/view/002/status.md` are displayed, then none of them scrolls horizontally as a page, and every value shown at full width is still reachable.
12. **[Proposed] Accessibility.** Given each of `/`, `/work-items/002` and `/view/002/verification/round-2/report.md`, in light and in dark mode, when axe-core checks the page against WCAG 2.2 A and AA, then it reports no violations. Every link can also be reached with the Tab key and shows a visible focus outline.
13. **[Proposed] Still local and offline.** Given the dependencies are installed, when the three pages above load in a browser, then no request goes anywhere except `127.0.0.1`, and with the network disconnected `npm start --prefix tools/dashboard` builds and shows the same pages.
14. **[Proposed] Still read-only, and 003 behaviour kept.**
    - Given a clean working tree, when the requester installs, starts, opens every page and view, and stops the dashboard, then `git status --porcelain` prints nothing.
    - 003's acceptance criteria 1 to 18 still pass, except where criteria 7 to 9 of this spec change a presentation detail.
15. **[Proposed] Visual foundation.** Given the build, when its dependencies are listed, then they include Angular Material and the Angular CDK, and the overview, details page and file view use its toolbar, table and chip components (open question 1, proposed answer (a)).
16. **[Proposed] Tests.** Given the repository at the candidate commit, when `npm test --prefix tools/dashboard` runs, then all tests pass, including new tests for link resolution in rendered files and for criterion 5.

## Open questions

1. **Visual foundation.** What should the new look be built on?
   - (a) **Angular Material**, the Angular team's component library (Material Design 3): ready-made toolbar, table, chips and cards, with built-in keyboard support, ARIA and a dark theme. It adds two dependencies and gives a recognisably "Google Material" look. It reverses 003's exclusion of component libraries.
   - (b) **The dashboard's own CSS**, redesigned with a small set of design tokens (colours, spacing, type scale), in the style of GitHub's interface. No new dependencies and full control of the look, but every component and its accessibility is built and checked by hand.
   - (c) **Tailwind CSS**, a utility CSS framework used at build time only. A common modern look and no runtime dependency, but the components are still built by hand, and the templates fill with utility classes.

   [Proposed] (a), because it is the standard component library for Angular apps and brings tested accessibility and dark-mode support, which "industry standard" most needs.
2. **Table features.** Should the overview gain new table features?
   - (a) **Presentation and navigation only:** the same rows and columns as today, restyled.
   - (b) **Also sorting** by clicking a column header, and **a text filter** that narrows the rows.
   - (c) **Also quick filters**, such as "waiting for me" (next actor is the requester) or by stage.

   [Proposed] (a), because there are four work items, and 003 left sorting and filtering out of scope. (b) or (c) can follow as their own work item once the list grows.
