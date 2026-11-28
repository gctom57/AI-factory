# 004 — Status

- **Title:** Dashboard UX/UI refresh and rendered Markdown
- **Current stage:** 10. Monitor
- **Next actor:** requester. Use the dashboard with `npm start --prefix tools/dashboard`. If a problem shows up, report it, and it becomes a new work item that links back to 004. The known minor issues are listed below.
- **Shipped:** annotated tag `dashboard-v0.2.0` on `4c4d6b9`, created 2026-11-28 after the requester approved the release ("approve the release"). The tag name and merge commit follow 003's release (`dashboard-v0.1.0`). `feature/004-dashboard-ux-refresh` was merged into `main` with `--no-ff`. Nothing has been pushed; there is no remote.
- **Known minor issues going in:** the station label "Implementation" is clipped at about 390 px and 800 px; `npm run check:ui` fails its own AC9 check on this work item's records, because it flags inline code that wraps although wrapping is intended (test script only); dates wrap inside tables in rendered Markdown files; on 004's evidence page the Spec review card lists spec-v1 "changes requested" before "approved"; on the evidence page the wait or shipped label runs straight on from the next-step text ("…below.Shipped 27 Nov"); a Claude wait recorded today reads "since today"; the axe tag list in `check:ui` lacks `wcag22a`; npm warns during install that some install scripts aren't covered by `allowScripts`. See [verification/round-2/report.md](verification/round-2/report.md).
- **Product review outcome:** the clone at `H:\dev\dashboard-product-review-004\repo\` was still at `4c4d6b9` when checked before shipping, and its only changes were the untracked scenario work items 910 to 916, so no product-review outputs were saved.
- **Candidate for code review:** `4c4d6b9` on `feature/004-dashboard-ux-refresh`, subject "Work item 004: rebuild the dashboard to the reference design (spec-v2)" (35 files under `tools/dashboard/`). Its parent `129f7d4` holds this work item's records up to the spec-v2 implementation. Earlier candidate: `c8605d7` (spec-v1).
- **AC14 after commit:** fresh clone detached at `4c4d6b9`; `npm ci`, `npm test` 176/176, `npm start -- --port 8799`, 9 pages, views, API and files fetched (all 200), server stopped by PID; `git status --porcelain` printed nothing. (For `c8605d7`: same check passed earlier.)
- **Implementation state:** spec-v2 done in `tools/dashboard/`, committed as `4c4d6b9` on top of `c8605d7`. Angular Material and CDK removed; own stylesheet following the reference design; stage strip, filters, gate status columns, wait times, evidence page grouped by gate; markdown-it file view kept. `npm test` 176/176 pass; build clean (initial bundle 405 kB); `check:ui` 66/66 pass. Independent check against AC1–22: no criterion failed; UNVERIFIED pending manual checks: `npm start` with the network disconnected (AC13); AC14 clean-clone run since passed (see AC14 after commit).
- **Product review setup:** `H:\dev\dashboard-product-review-004\CHECKLIST.md`. Parts A to D (overview, evidence page, file view, narrow window, dark mode, back button, Ctrl+C, offline) run in this repository, whose `tools/dashboard/` matches `4c4d6b9` and has dependencies installed. Part F (scenario work items 910 to 916 from the verification run) runs in a clone at `H:\dev\dashboard-product-review-004\repo\`, detached at `4c4d6b9`, with `npm ci` and a build done; its only changes are the untracked 910 to 916. Before handover, the API in this repository showed 004 at `Product review` with spec review, code review and verification passed and product review in progress.
- **Branch:** `feature/004-dashboard-ux-refresh` (from `main` at `75754d2`, the 003 release merge). The 004 records are committed on the branch, which is merged into `main`.
- **Latest revision:** [spec-v2.md](spec-v2.md)
- **Approved revision:** spec-v1, see Approval

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/004/spec-v1.md` |
| Content hash (`git hash-object`) | `2c75bf00645c63a11cb5e886f102c67f62e52f2e` |
| Date | 2026-11-28 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 004 approve v1` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
This approval accepts the revision's proposed defaults, including the proposed answers to its 2 open questions.
Approval does not carry over: spec-v2 needs review.

| Field | Value |
|---|---|
| Approved file | `docs/work-items/004/spec-v2.md` |
| Content hash (`git hash-object`) | `20b77e09cb13d4f719085fd4dba1ecee3e17c2e0` |
| Date | 2026-11-28 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 004 approve v2` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
This approval accepts the revision's proposed defaults, including the proposed answers to its 4 open questions.

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-28 | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 4. Spec review | Approval of spec-v1 (see Approval) | 2026-11-28 | n/a (requester) | n/a |
| 5. Implementation | `tools/dashboard/` on `feature/004-dashboard-ux-refresh` (uncommitted): `npm test` 125/125 pass; build clean, no budget warnings; `npm run check:ui` 32 passed, 0 failed (axe WCAG 2.2 AA light and dark, Tab focus, 390px, nowrap, chips, anchors, rendering, links, Raw bytes, unsafe-HTML fixture, text file, requests only to 127.0.0.1); server run on port 8799 (raw bytes identical, traversal 404, POST 405, port-in-use message); independent check (separate verifier agent, read-only): no defects, AC13 offline run and AC14 clean-tree run unverified pending manual checks | 2026-11-28 | claude-opus-5-5 (orchestrator); planner, implementers and verifier: separate subagents | n/a (implements the dashboard change) |
| 6. Code review | [feedback/code-review-c8605d7.md](feedback/code-review-c8605d7.md), round 1: commit `c8605d7`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification | [verification/report.md](verification/report.md): 14 PASS, 2 PARTIAL (AC13 network blocked by proxy, not disconnected; AC14 no Ctrl+C or back button, and two 003 preconditions not reproducible with current data), 0 FAIL; 7 low-severity observations; recommends approval. Run [A](verification/run-A/) in a fresh clone at the candidate, with headless-Chrome DOM, CDP and screenshots | 2026-11-28 | claude-opus-5-5 (executor and checker: separate fresh subagents) | n/a (candidate `c8605d7`) |
| 7. Verification | [feedback/verification-c8605d7.md](feedback/verification-c8605d7.md), round 1: commit `c8605d7`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 4. Spec review | [review-v1.md](review-v1.md): changes requested | 2026-11-28 | n/a (requester) | n/a |
| 3. Specification | [spec-v2.md](spec-v2.md) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 4. Spec review | Approval of spec-v2 (see Approval) | 2026-11-28 | n/a (requester) | n/a |
| 5. Implementation | spec-v2 in `tools/dashboard/` on `feature/004-dashboard-ux-refresh` (uncommitted, on top of `c8605d7`): `npm test` 176/176 pass; build clean, no budget warnings; `npm run check:ui` 66 passed, 0 failed (axe WCAG 2.2 AA light and dark on 4 routes, Tab focus, aria-pressed, 390px cards, stage strip, filters with reload and back, gate statuses, wait times, evidence page, no `mat-` elements, requests only to 127.0.0.1, no font files); independent check (separate verifier agent, read-only): no criterion failed, one wrapping gap fixed in 2 recovery cycles, AC13 offline run and AC14 clean-clone run unverified pending manual checks | 2026-11-28 | claude-opus-5-5 (orchestrator); planner, implementers and verifier: separate subagents | n/a (implements the dashboard change) |
| 6. Code review | [feedback/code-review-4c4d6b9.md](feedback/code-review-4c4d6b9.md), round 1: commit `4c4d6b9`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification | [verification/round-2/report.md](verification/round-2/report.md): 19 PASS, 3 PARTIAL (AC11 station label "Implementation" clipped at 390 and 800 px; AC13 network blocked by proxy, not disconnected; AC14 no Ctrl+C, two 003 preconditions not reproducible), 0 FAIL; candidate's own `check:ui` 65/66 at the commit (its AC9 check is broader than criterion 9); recommends requesting small changes. Run [A](verification/round-2/run-A/) in a fresh clone at the candidate, with its own today-dated fixtures, CDP DOM, interactions and screenshots | 2026-11-28 | claude-opus-5-5 (executor and checker: separate fresh subagents) | n/a (candidate `4c4d6b9`) |
| 7. Verification | [feedback/verification-4c4d6b9.md](feedback/verification-4c4d6b9.md), round 1: commit `4c4d6b9`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification | [feedback/verification-4c4d6b9.md](feedback/verification-4c4d6b9.md), round 2: commit `4c4d6b9`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 8. Product review | [feedback/product-review-4c4d6b9.md](feedback/product-review-4c4d6b9.md), round 1: commit `4c4d6b9`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 9. Ship | Tag `dashboard-v0.2.0` → `4c4d6b9`; `feature/004-dashboard-ux-refresh` merged into `main` (`--no-ff`) | 2026-11-28 | n/a (requester approved) | n/a (dashboard at `4c4d6b9`) |

## History

- 2026-11-28: work item created with `/spec`; spec-v1 drafted; waiting for the requester's spec review.
- 2026-11-28: spec-v1 approved (`2c75bf00`); spec review gate passed; implementation is next, on branch `feature/004-dashboard-ux-refresh`.
- 2026-11-28: implementation started at the requester's request; branch `feature/004-dashboard-ux-refresh` created from `main` (`75754d2`).
- 2026-11-28: dashboard refresh implemented in `tools/dashboard/` (uncommitted); 125 tests and 32 browser checks pass; independent check found no defects, two manual checks remain; waiting for the requester.
- 2026-11-28: records and implementation committed at the requester's request (`ed46ac1`, `c8605d7`); AC14 clean-tree check passed on a fresh clone; waiting for code review.
- 2026-11-28: code review of `c8605d7`, round 1: approved (recorded with /gate in [feedback/code-review-c8605d7.md](feedback/code-review-c8605d7.md)); stage 7. Verification.
- 2026-11-28: verification of `c8605d7`: 14 PASS, 2 PARTIAL, 0 FAIL; checker recommends approval; waiting for the requester's decision.
- 2026-11-28: verification of `c8605d7`, round 1: changes requested (recorded with /gate in [feedback/verification-c8605d7.md](feedback/verification-c8605d7.md)); stage 5. Implementation.
- 2026-11-28: requester's feedback on spec-v1 saved in [review-v1.md](review-v1.md) (make the dashboard look and work like their reference page); spec-v2 drafted; the spec-v1 approval does not carry over; waiting for the requester's spec review.
- 2026-11-28: spec-v2 approved (`20b77e09`); spec review gate passed; implementation is next, on branch `feature/004-dashboard-ux-refresh`.
- 2026-11-28: implementation of spec-v2 started at the requester's request, on `feature/004-dashboard-ux-refresh` from `c8605d7`.
- 2026-11-28: spec-v2 implemented in `tools/dashboard/` (uncommitted); 176 tests and 66 browser checks pass; independent check found no failed criterion, two manual checks remain; waiting for the requester.
- 2026-11-28: records and spec-v2 implementation committed at the requester's request (`129f7d4`, `4c4d6b9`); AC14 clean-clone check passed; waiting for code review.
- 2026-11-28: code review of `4c4d6b9`, round 1: approved (recorded with /gate in [feedback/code-review-4c4d6b9.md](feedback/code-review-4c4d6b9.md)); stage 7. Verification.
- 2026-11-28: verification of `4c4d6b9`: 19 PASS, 3 PARTIAL, 0 FAIL; checker recommends requesting small changes (clipped station label at narrow widths; `check:ui` AC9 check too broad); waiting for the requester's decision.
- 2026-11-28: verification of `4c4d6b9`, round 1: changes requested (recorded with /gate in [feedback/verification-4c4d6b9.md](feedback/verification-4c4d6b9.md)); stage 5. Implementation.
- 2026-11-28: verification of `4c4d6b9`, round 2: approved (recorded with /gate in [feedback/verification-4c4d6b9.md](feedback/verification-4c4d6b9.md)); stage 8. Product review.
- 2026-11-28: product review prepared for `4c4d6b9` (checklist and clone at `H:\dev\dashboard-product-review-004\`); waiting for the requester.
- 2026-11-28: product review of `4c4d6b9`, round 1: approved (recorded with /gate in [feedback/product-review-4c4d6b9.md](feedback/product-review-4c4d6b9.md)); stage 9. Ship.
- 2026-11-28: requester approved the release ("approve the release"); tagged `4c4d6b9` as `dashboard-v0.2.0`; branch merged into `main`; monitoring started.
