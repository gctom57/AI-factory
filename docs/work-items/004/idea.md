# 004 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-28
- **Submitted by:** requester

## Original request

> improve the dashboard UX/UI to match the industry standard. Improve the markdown file display by using the best library available if needed.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.**
- **The dashboard released in 003 as `dashboard-v0.1.0`.** Checked `tools/dashboard/`: `src/app/overview-page.html`, `details-page.html`, `src/styles.css`, `package.json` and `README.md`.
  - The front end is Angular 22.3 with 75 lines of its own CSS. The pages are plain bordered tables and a definition list, with no colour coding, no dark mode and no layout for narrow screens.
  - The only dependencies are Angular, Express and RxJS.
- **003's spec, `docs/work-items/003/spec-v4.md`.**
  - Its *Out of scope* list excludes "UI component libraries such as Angular Material" and "Rendering Markdown evidence files as formatted HTML". This request reopens both.
  - It also requires the dashboard to work offline after install, to load no web fonts or CDN files, to serve only `127.0.0.1`, and never to write under `docs/work-items/`.
  - Work-item files are served raw as `text/plain` at `/files/<path>`, so a Markdown table shows as lines of `|` and `---`.
- **003's `status.md`, "Known minor issues going in".** These are UX defects this request naturally covers:
  - Overview evidence cells are plain text when the last evidence row has no link (001 and 002 today).
  - Raw backticks show in the details page's *Workflow revision* column.
  - Gate and date cells wrap at narrow widths.

**Reproduction.** not applicable

### User problem

The requester uses the dashboard to see where work items stand. Today it looks like an unstyled HTML page.
- Every decision reads the same, whatever its outcome: approved, changes requested and "none" are all plain text in identical cells, so the eye can't find what needs attention.
- Following any evidence link opens raw Markdown source. Reports and status files are mostly tables, so the requester reads pipe characters and dashes instead of the content.

### Smallest demonstrable outcome

Two things side by side:
- The overview and a details page, styled after common dashboard conventions: colour-coded decisions, a clear header and layout, and readable in dark mode and on a narrow window.
- 002's `verification/round-2/report.md` opened from the dashboard, with headings, tables and code formatted, and its links working.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Visual foundation: Angular Material, or a redesign with the dashboard's own CSS, or Tailwind CSS.
2. Table features: presentation and navigation only, or also sorting and filtering on the overview.
