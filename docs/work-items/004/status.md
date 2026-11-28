# 004 — Status

- **Title:** Dashboard UX/UI refresh and rendered Markdown
- **Current stage:** 5. Implementation
- **Next actor:** requester: try the dashboard (`npm start --prefix tools/dashboard`), then ask for the implementation to be committed for code review. Two manual checks remain (below).
- **Implementation state:** done in `tools/dashboard/`, uncommitted. Angular Material 22.3 and CDK; markdown-it 15.0.3 with markdown-it-anchor 10.1.0 for the new `/view/<path>` page; new `npm run check:ui` (headless Chrome with axe-core). `npm test` 125/125 pass; build clean; `check:ui` 32/32 pass. Independent check against AC1–16: no defects; UNVERIFIED pending manual checks: `npm start` with the network physically disconnected (AC13, second half); clean `git status --porcelain` after install, start and stop on a fresh checkout once committed (AC14).
- **Branch:** `feature/004-dashboard-ux-refresh` (from `main` at `75754d2`, the 003 release merge). The 004 records are not committed yet.
- **Latest revision:** [spec-v1.md](spec-v1.md)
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

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-28 | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 4. Spec review | Approval of spec-v1 (see Approval) | 2026-11-28 | n/a (requester) | n/a |
| 5. Implementation | `tools/dashboard/` on `feature/004-dashboard-ux-refresh` (uncommitted): `npm test` 125/125 pass; build clean, no budget warnings; `npm run check:ui` 32 passed, 0 failed (axe WCAG 2.2 AA light and dark, Tab focus, 390px, nowrap, chips, anchors, rendering, links, Raw bytes, unsafe-HTML fixture, text file, requests only to 127.0.0.1); server run on port 8799 (raw bytes identical, traversal 404, POST 405, port-in-use message); independent check (separate verifier agent, read-only): no defects, AC13 offline run and AC14 clean-tree run unverified pending manual checks | 2026-11-28 | claude-opus-5-5 (orchestrator); planner, implementers and verifier: separate subagents | n/a (implements the dashboard change) |

## History

- 2026-11-28: work item created with `/spec`; spec-v1 drafted; waiting for the requester's spec review.
- 2026-11-28: spec-v1 approved (`2c75bf00`); spec review gate passed; implementation is next, on branch `feature/004-dashboard-ux-refresh`.
- 2026-11-28: implementation started at the requester's request; branch `feature/004-dashboard-ux-refresh` created from `main` (`75754d2`).
- 2026-11-28: dashboard refresh implemented in `tools/dashboard/` (uncommitted); 125 tests and 32 browser checks pass; independent check found no defects, two manual checks remain; waiting for the requester.
