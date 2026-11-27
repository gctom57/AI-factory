# 002 — Status

- **Title:** Gate feedback recorded on the work item, linked to commits
- **Current stage:** 10. Monitor
- **Next actor:** requester. Use `/gate` at real code-review, verification and product-review gates. If a problem shows up, report it, and it becomes a new work item that links back to 002. Watch especially for the known minor issues below.
- **Shipped:** annotated tag `gate-v0.1.0` on `b1b5c98`, created 2026-11-27 and approved by the requester (tag name `gate-v0.1.0`, merge by merge commit). `feature/002-gate-feedback` was merged into `main` with `--no-ff`. Nothing has been pushed; there is no remote.
- **Product review:** `b1b5c98` accepted by the requester on 2026-11-27 (`/gate 002 product-review b1b5c98 approve`). The prepared projects at `H:\dev\gate-product-review-002\` were unchanged when checked before shipping (no feedback files, no new commits), so no product-review outputs were saved.
- **Known minor issues going in:** no check that the gate matches the current stage; a failed write leaves a feedback file not linked from `status.md`, and a retry adds a duplicate round; harmless edit failures also stop the recording; smoke test 5 has one wrong bullet; the usage text shows `NNN`; a 7-character hash-prefix clash blocks recording. See [verification/report.md](verification/report.md) section 4 and [verification/round-2/report.md](verification/round-2/report.md) section 6.
- **Product review setup:** skill extracted with `git archive b1b5c98` into `project-git/` (Git, commits C1 `b57892b` and C2 `f51a780`) and `project-nogit/` (not a Git repository). Blob IDs match `b1b5c98` (SKILL.md `7296aa57`, template `3a3000af`, fixture `718f88b7`). `CHECKLIST.md` is `tests/smoke/gate/README.md` at `b1b5c98` (`bf868f6c`). The README there lists the known issues from verification round 2.
- **Branch:** `feature/002-gate-feedback` (from `main` at `a903101`, which holds the approved spec)
- **Candidate for code review:** the commit on `feature/002-gate-feedback` with subject "Work item 002: implement /gate". It adds `.claude/skills/gate/SKILL.md`, `.claude/skills/gate/templates/feedback.md`, `tests/smoke/gate/README.md`, `tests/smoke/gate/fixture/docs/work-items/001/status.md`
- **Fix candidate (after verification of `74c272b`):** the commit on `feature/002-gate-feedback` with subject "Work item 002: fix verification defect 2 and checklist gaps". It changes `.claude/skills/gate/SKILL.md` (new section 5 step 3 and rule: no `git checkout`/`restore`/`reset`/`stash`/`clean` on work-item files; on a failed write, stop and report) and `tests/smoke/gate/README.md` (distinct report contents with a full-hash match, branch and tag checks, product-review changes-requested run, missing refusals, smoke tests 5 and 6).
- **Latest revision:** [spec-v3.md](spec-v3.md)
- **Approved revision:** spec-v3, see Approval

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/002/spec-v3.md` |
| Content hash (`git hash-object`) | `1f06d4a00316e8f38e41b09aa558c52f0483d317` |
| Date | 2026-11-27 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 002 approve v3` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
This approval accepts the revision's proposed defaults, including the proposed answer to its 1 open question.

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-27 | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-27 | claude-opus-5-5 | 08db389 |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-27 | claude-opus-5-5 | 08db389 |
| 4. Spec review | [review-v1.md](review-v1.md): changes requested, open questions 1 to 4 answered | 2026-11-27 | n/a (requester) | n/a |
| 3. Specification | [spec-v2.md](spec-v2.md) | 2026-11-27 | claude-opus-5-5 | 08db389 |
| 4. Spec review | [review-v2.md](review-v2.md): changes requested, three v2 defaults accepted or changed, one question asked | 2026-11-27 | n/a (requester) | n/a |
| 3. Specification | [spec-v3.md](spec-v3.md) | 2026-11-27 | claude-opus-5-5 | 08db389 |
| 4. Spec review | Approval of spec-v3 (see Approval) | 2026-11-27 | n/a (requester) | n/a |
| 5. Implementation | Commit "Work item 002: implement /gate" on `feature/002-gate-feedback`: `/gate` skill and smoke tests; developer smoke run (below) | 2026-11-27 | claude-opus-5-5 | n/a (implements the workflow) |
| 6. Code review | [feedback/code-review-74c272b.md](feedback/code-review-74c272b.md), round 1: commit `74c272b`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | 74c272b |
| 7. Verification | [verification/report.md](verification/report.md): 16 PASS, 2 PARTIAL (AC8 ambiguous hash not exercised; AC13 branch/tag not captured), 0 FAIL; runs [A](verification/run-A/replies.md) and [B](verification/run-B/replies.md) with a snapshot after every step; [trace](verification/trace/answer.md) | 2026-11-27 | claude-opus-5-5 (executors, tracer and checker: separate fresh subagents) | skill at `74c272b` |
| 7. Verification | [feedback/verification-74c272b.md](feedback/verification-74c272b.md), round 1: commit `74c272b`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | 74c272b |
| 5. Implementation (fix) | Commit "Work item 002: fix verification defect 2 and checklist gaps": fixes for verification defect 2 and the checklist gaps (feedback/verification-74c272b.md). Developer check of smoke test 5 (read-only `status.md`, one fresh subagent, scratch project, outputs not kept): reply began "Recording failed…", named the orphaned feedback file, `status.md` byte-for-byte unchanged with earlier uncommitted lines intact, nothing restored | 2026-11-27 | claude-opus-5-5 | n/a (implements the workflow) |
| 6. Code review | [feedback/code-review-b1b5c98.md](feedback/code-review-b1b5c98.md), round 1: commit `b1b5c98`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification (round 2) | [verification/round-2/report.md](verification/round-2/report.md): 17 PASS, 1 PARTIAL (AC8 ambiguous hash not exercised), 0 FAIL; defect 2 fixed; 5 of 6 checklist gaps closed; run [C](verification/round-2/run-C/replies.md) with a snapshot after every step | 2026-11-27 | claude-opus-5-5 (executor and checker: separate fresh subagents) | skill at `b1b5c98` |
| 7. Verification | [feedback/verification-b1b5c98.md](feedback/verification-b1b5c98.md), round 1: commit `b1b5c98`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 8. Product review | [feedback/product-review-b1b5c98.md](feedback/product-review-b1b5c98.md), round 1: commit `b1b5c98`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 9. Ship | Tag `gate-v0.1.0` → `b1b5c98`; `feature/002-gate-feedback` merged into `main` (`--no-ff`) | 2026-11-27 | n/a (requester approved) | skill at `b1b5c98` |

### Developer smoke run (implementation stage, not verification)

One fresh subagent ran the 12 commands of `tests/smoke/gate/README.md` (smoke tests 1 to 3, and the product-review run of smoke test 4) by following the skill files. It worked in a scratch Git repository holding only the skill, the fixture and two commits. It was given the commands, not the expected results. Claude then inspected the files on disk. The outputs were in a temporary folder and are not kept.

- **Recorded correctly:** both lines of a two-line feedback, kept verbatim with its Markdown; a second round appended to the same file, with round 1 unchanged; `approve, but rename the folder` recorded as changes requested, and `APPROVE` and `Approve` as approved; full 40-character hashes; both reports linked, with hashes matching `git hash-object`; `Report: unknown` when no report named the commit; stages 5, 7, 8 and 9 and their next actors; only additions to `status.md`, apart from the stage and next-actor lines; changes only under `docs/work-items/001/`, and no commit.
- **Refused, recording nothing:** no commit (`Looks`), `added`, `1234567`, gate `review`, work item `009`.
- **Not exercised:** an ambiguous short hash; the trace from a fresh session (AC5).
- **Fixed afterwards:** the `(nothing)` placeholder referred to the fourth part instead of the third, and the reply had no fixed wording. Both were corrected in `SKILL.md`; the corrected file hasn't been re-run.
- **Observed, not changed:** `/gate` doesn't check that the gate matches the current stage, or that a commit passed the earlier gates. A verification approval of one commit was recorded after the code-review approval of another. The spec doesn't ask for this check.

## History

- 2026-11-27: work item created with `/spec`; spec-v1 drafted; waiting for the requester's spec review.
- 2026-11-27: review-v1 received (answers to open questions 1 to 4, no approval); spec-v2 drafted; waiting for the requester's spec review.
- 2026-11-27: review-v2 received (capitalization allowed, report rule and next-actor rule accepted, question about the commit-length rule; no approval); spec-v3 drafted with open question 5; waiting for the requester's spec review.
- 2026-11-27: spec-v3 approved (`1f06d4a0`); spec review gate passed; implementation is next, on branch `feature/002-gate-feedback`.
- 2026-11-27: approved spec committed on `main` (`a903101`); `/gate` implemented on `feature/002-gate-feedback` with smoke tests; developer smoke run done; waiting for code review.
- 2026-11-27: code review of `74c272b`, round 1: approved (recorded with /gate in [feedback/code-review-74c272b.md](feedback/code-review-74c272b.md)); stage 7. Verification.
- 2026-11-27: verification of `74c272b`: 16 PASS, 2 PARTIAL, 0 FAIL; 5 minor defects or risks outside the criteria; waiting for the requester's decision.
- 2026-11-27: verification of `74c272b`, round 1: changes requested (recorded with /gate in [feedback/verification-74c272b.md](feedback/verification-74c272b.md)); stage 5. Implementation.
- 2026-11-27: verification evidence committed (`22bc2d9`); defect 2 and the checklist gaps fixed; developer check of the failed-write rule passed; waiting for code review of the fix.
- 2026-11-27: code review of `b1b5c98`, round 1: approved (recorded with /gate in [feedback/code-review-b1b5c98.md](feedback/code-review-b1b5c98.md)); stage 7. Verification.
- 2026-11-27: verification round 2 of `b1b5c98`: 17 PASS, 1 PARTIAL, 0 FAIL; defect 2 fixed; 4 new minor issues; waiting for the requester's decision.
- 2026-11-27: verification of `b1b5c98`, round 1: approved (recorded with /gate in [feedback/verification-b1b5c98.md](feedback/verification-b1b5c98.md)); stage 8. Product review.
- 2026-11-27: product review prepared at `H:\dev\gate-product-review-002\` for `b1b5c98`; waiting for the requester.
- 2026-11-27: product review of `b1b5c98`, round 1: approved (recorded with /gate in [feedback/product-review-b1b5c98.md](feedback/product-review-b1b5c98.md)); stage 9. Ship.
- 2026-11-27: requester approved ship (tag `gate-v0.1.0`, merge commit); tagged `b1b5c98`; branch merged into `main`; monitoring started.
