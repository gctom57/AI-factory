# 003 — Specification v1: Local work-item dashboard

- **Work item:** 003 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

The requester, working on this repository on their own machine. They want to see in one place where every work item stands (its stage, who acts next, which review decisions have been made, and where the evidence is) so they can choose what to do next without reading each `status.md`.

## Example input and output

The input is always the current content of `docs/work-items/`. The examples use the repository as it is today, with 003 just created.

### Example 1: overview of all work items

**Input**
`docs/work-items/` holds 001, 002 and 003.
- 002's `status.md` has stage `10. Monitor`, next actor beginning "requester. Use `/gate` at real code-review…", an approval of spec-v3, and `/gate` feedback files for code review, verification and product review.
- 003's `status.md` has stage `4. Spec review` and no approval.

**Output** (one row per work item; the layout is proposed)

| # | Title | Stage | Next actor | Spec review | Code review | Verification | Product review | Evidence |
|---|---|---|---|---|---|---|---|---|
| 001 | `/spec`, request → reviewable specification | 10. Monitor | requester. | spec-v2 approved, 2026-11-27 | *see open question 2* | *see open question 2* | *see open question 2* | 14 rows; latest: 9. Ship |
| 002 | Gate feedback recorded on the work item, linked to commits | 10. Monitor | requester. | spec-v3 approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | `b1b5c98` approved, 2026-11-27 | 18 rows; latest: 9. Ship |
| 003 | Local work-item dashboard | 4. Spec review | requester: review spec-v1, then … | no decision yet (latest: spec-v1) | none | none | none | 3 rows; latest: 3. Specification |

Each work-item number links to its `status.md`. Each evidence summary links to the latest evidence file.

### Example 2: details of one work item

**Input**
The requester expands 002.

**Output**
- The full next-actor text.
- Every recorded decision per gate, in order. For verification: `74c272b` changes requested, then `b1b5c98` approved. Each one links to its feedback file, for example `feedback/verification-74c272b.md`.
- 002's whole Evidence table, with each link working. For example, `verification/round-2/report.md` opens the report.

### Example 3: a decision that exists only as prose (001)

**Input**
001's `status.md` says "Code review (fix round): commit `08db389` approved by the requester on 2026-11-27", but 001 has no `/gate` feedback file.

**Output**, depending on open question 2:
- (a) Code review shows `not in a structured record`, with a link to 001's `status.md`.
- (b) Code review shows `08db389` approved, 2026-11-27, extracted from the text.

### Example 4: an incomplete work item

**Input**
`docs/work-items/004/` exists with an `idea.md` but no `status.md`.

**Output**
004 is still listed, with stage `unknown`, next actor `unknown`, and the note `status.md missing`. The other rows are unaffected.

## Scope

### In scope
1. A read-only overview of every work item in `docs/work-items/`.
2. For each work item: title, stage, next actor, the latest review decision at each gate, and its evidence with links.
3. A details view per work item: full next-actor text, every recorded decision, the whole Evidence table.
4. Reading the records as they exist today (001's and 002's formats), and showing `unknown` for anything missing.
5. A way to bring the view up to date after work items change.

### Out of scope
- Changing anything from the dashboard: approving, recording feedback, running `/spec` or `/gate`, editing status.
- Backfilling 001 with `/gate` feedback files, or changing the format of `status.md` or of the `/spec` and `/gate` skills.
- Filtering, searching, sorting by column, charts, and history over time.
- Automatic refresh while files change, notifications.
- Hosting, sharing or accessing the dashboard from another machine.
- Ship and monitoring details beyond what the stage and next actor say (for example tag names).
- Showing review decisions for work items in other repositories.

## Decisions

- **[Decided]** The dashboard is small and local. *(source: request: "a small local dashboard")*
- **[Decided]** It shows every work item. *(source: request: "every work item's")*
- **[Decided]** For each work item it shows the stage, the next actor, the review decisions and the evidence. *(source: request: "stage, next actor, review decisions and evidence")*
- **[Decided]** These are visible at a glance, so the requester doesn't have to open each `status.md`. *(source: request: "at a glance, so I can see where things stand without opening each status.md")*

## Proposed defaults

- **[Proposed]** A work item is a directory in `docs/work-items/` whose name is exactly three digits, the same rule `/spec` uses. Work items are listed in ascending number order. Reason: matches the existing convention.
- **[Proposed]** The dashboard never creates, changes or deletes anything under `docs/work-items/`. Reason: the request asks only to show; the records stay owned by `/spec`, `/gate` and the requester.
- **[Proposed]** Title, stage and next actor come from the `Title`, `Current stage` and `Next actor` header lines of `status.md`. A missing line shows `unknown`. A missing or unreadable `status.md` lists the work item with `unknown` values and the note `status.md missing` or `status.md unreadable`. Reason: the repository rule is to write `unknown` rather than guess, and "every work item" means none is silently left out.
- **[Proposed]** The overview shows the next actor's first sentence; the details view shows the full text. Reason: 002's next actor is a paragraph, which would make the row unreadable at a glance.
- **[Proposed]** Review decisions are shown for four gates: spec review, code review, verification and product review.
  - Spec review comes from the *Approval* tables in `status.md` (approved revision and date) and from the `review-vK.md` files (changes requested).
  - The other three come from `/gate` feedback files in `feedback/`, using each round's `Outcome:` line.
  - The overview shows the latest decision per gate. Latest means the one whose file is linked last in the Evidence table; within one file, the highest round.
  - A gate with no decision shows `none`. For spec review, when the latest revision has no decision yet, it shows `no decision yet (latest: spec-vK)`.
  - If an approved revision is not the latest, it shows `spec-vK approved; spec-vM newer, not approved`.

  Reason: these are the gates whose decisions the repository records; the latest decision is what tells the requester where things stand.
- **[Proposed]** The overview's evidence cell shows the number of rows in the Evidence table and the stage of the last row, linked to that row's first evidence link. The details view shows the whole Evidence table with working links. Reason: 18 rows don't fit "at a glance", but nothing is hidden.
- **[Proposed]** Links go to the files in the repository (work-item `status.md`, feedback files, evidence files) and open them directly. Reason: the evidence is the files themselves.
- **[Proposed]** The dashboard works with no network connection and loads nothing from the internet. Reason: one reading of "local", and it keeps the dashboard free of outside services.
- **[Proposed]** The view states when it was produced, for example `Generated 2026-11-27 14:05`. Reason: if the view can be out of date, the requester needs to see that.
- **[Proposed]** If open question 1 is answered (b): the script is a single Java source file run with `java tools/dashboard/Dashboard.java` (JDK 21, already installed, no build step and no libraries). It writes `out/dashboard/index.html`, and `out/` is added to `.gitignore`. Reason: the requester's background is Java; a generated file kept out of Git can't be committed stale.

## Acceptance criteria

1. **Every work item listed.** Given `docs/work-items/` holds 001, 002 and 003, each with a `status.md`, when the requester displays the dashboard, then it shows exactly one entry for each of 001, 002 and 003, and no other entries.
2. **Stage and next actor.** Given 002's `status.md` says `Current stage: 10. Monitor` and its next actor starts with "requester.", when the dashboard is displayed, then 002's entry shows the stage `10. Monitor` and the next actor "requester." without the requester opening any file.
3. **Spec review decision.** Given 002's *Approval* table records `spec-v3` approved on 2026-11-27, when the dashboard is displayed, then 002's entry shows that spec-v3 was approved on 2026-11-27.
4. **No decision yet.** Given 003's `status.md` has no approval record, when the dashboard is displayed, then 003's entry shows that no spec review decision has been recorded.
5. **Evidence reachable.** Given 002's Evidence table links `verification/round-2/report.md`, when the requester follows that evidence from the dashboard, then the report opens.
6. **Up to date when displayed again.** Given the dashboard was displayed, when 003's `status.md` stage changes to `5. Implementation (not started)` and the requester displays the dashboard again, then 003 shows stage `5. Implementation (not started)`.
7. **[Proposed] Latest gate decision.** Given 002 has verification decisions `74c272b` changes requested and then `b1b5c98` approved, when the dashboard is displayed, then 002's overview shows verification `b1b5c98` approved. Its details view shows both decisions in that order, each linked to its feedback file.
8. **[Proposed] One row and first sentence.** Given the three work items above, when the dashboard is displayed, then each work item's summary is one row in work-item order, and 002's next-actor cell shows only "requester.". The full text appears in its details view.
9. **[Proposed] Evidence summary.** Given 002's Evidence table has 18 rows and the last is `9. Ship`, when the dashboard is displayed, then the overview shows `18 rows; latest: 9. Ship`, and the details view lists all 18 rows.
10. **[Proposed] Missing data.**
    - Given `docs/work-items/004/` has no `status.md`, when the dashboard is displayed, then 004 is listed with stage `unknown`, next actor `unknown` and the note `status.md missing`, and 001 to 003 are shown as before.
    - Given a work item's `status.md` has no `Next actor` line, then its next actor shows `unknown`.
11. **[Proposed] Read-only.** Given a clean working tree, when the dashboard is produced and displayed, then `git status --porcelain -- docs/work-items` prints nothing.
12. **[Proposed] Offline.** Given the network is disconnected, when the dashboard is produced and displayed, then it shows the same content as with the network connected.
13. **[Proposed] Generation time.** Given the dashboard was produced at a known time, when it is displayed, then it shows that date and time.
14. **[Proposed] Prose-only decisions (open question 2, default (a)).** Given 001 has no `/gate` feedback files, when the dashboard is displayed, then 001's code review, verification and product review each show `not in a structured record` with a link to 001's `status.md`.
15. **[Proposed] Script and page (open question 1, default (b)).**
    - Given a clean checkout, when the requester runs `java tools/dashboard/Dashboard.java` from the repository root with no Claude session, then the command writes `out/dashboard/index.html` and prints its path.
    - When that file is opened in a browser, it shows the dashboard of criteria 1 to 14.
    - Afterwards, `git status --porcelain` shows no new or changed files.

## Open questions

1. **Form of the dashboard.** How is the dashboard produced, opened and refreshed?
   - (a) A Claude command such as `/dashboard` that prints the overview as a table in the session. Nothing new to install and no files written. It needs a Claude session and model usage each time, and wording may vary between runs. A details view would be a second command or argument.
   - (b) A script with no dependencies that writes one static HTML page, opened in a browser. Rerunning the script refreshes it. Same input gives the same page, and no Claude session is needed. It needs a runtime (Java 21, Python 3 and Node 24 are installed here), and the page is out of date until rerun.
   - (c) A small local web server: refreshing the browser shows current state. Never stale, but a process has to be running, and it adds a service.

   [Proposed] (b), because it gives the same answer every time, runs without a model, and adds no service. The handoff asks for services only when a concrete problem warrants them.
2. **Review decisions recorded only as prose.** 001's code review, verification and product review decisions exist only as sentences in its `status.md`, not as `/gate` feedback files. How should the dashboard show them?
   - (a) Show `not in a structured record` with a link to `status.md`. Never wrong, but 001's row shows less.
   - (b) Extract them from the text. 001's row is complete, but free text can be misread, and a misreported decision is shown as fact.

   [Proposed] (a), because a dashboard that may misreport a review decision is worse than one that points to the record. Work items from 002 onward use `/gate`, so this affects only 001.
