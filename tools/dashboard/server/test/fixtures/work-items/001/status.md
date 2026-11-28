# 001 — Status

- **Title:** `/spec`, request → reviewable specification
- **Current stage:** 10. Monitor
- **Next actor:** requester. Use `/spec` on real requests. If a problem shows up, report it, and it becomes a new work item that links back to 001. Watch especially for the known minor issue below.
- **Shipped:** annotated tag `spec-v0.1.0` on `08db389`, created 2026-11-27 and approved by the requester (tag name `spec-v0.1.0`, merge by merge commit). `feature/001-spec-command` was merged into `main` with `--no-ff`. Nothing has been pushed; there is no remote.
- **Product review:** `08db389` accepted by the requester on 2026-11-27. Requester's words (verbatim): `Accept`. See [product-review/](product-review/README.md).
- **Product review setup:** skill files extracted with `git archive 08db389`. All six blob IDs match `08db389`. Neither project is a Git repository. `CHECKLIST.md` is `tests/smoke/spec/README.md` at `08db389`.
- **Known minor issue going in:** writer inferences are sometimes recorded as `[Decided]` (round-2 report, new defect 1).
- **Verification:** round 2 accepted by the requester, who chose product review. See [verification/round-2/report.md](verification/round-2/report.md).
- **Round 2 result:** 12 of 13 criteria PASS. AC1 is PARTIAL because the "highest is NNN, so NNN+1" case wasn't exercised. That case passed in round 1 (run A created `002`), and the numbering instructions are unchanged between `19587e8` and `08db389` (orchestrator's note, checked with `git diff`). Round-1 defects 1, 2, 3 and 6 are fixed. One new minor defect: writer inferences sometimes recorded as `[Decided]`.
- **Candidate:** commit `08db389`. It fixes verification defects 1, 2, 3, 5 and 6. Defect 4 needs no change: AC6 and the checklist agree, and the skill follows them.
- **Code review (fix round):** commit `08db389` approved by the requester on 2026-11-27. Requester's words (verbatim): `approve`.
- **Previous verification:** `19587e8` had 12 of 13 criteria PASS. AC11 was PARTIAL (an evidence gap, not a failure), and 6 minor defects were found. See [verification/report.md](verification/report.md).
- **Code review:** commit `19587e8` approved by the requester on 2026-11-27. Requester's words (verbatim): `approved`.
- **Latest revision:** [spec-v2.md](spec-v2.md)
- **Approved revision:** see the approval record below
- **Branch:** `feature/001-spec-command`
- **Candidate for review:** commit `19587e8`. It adds `.claude/skills/spec/` and `tests/smoke/spec/README.md`.

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/001/spec-v2.md` |
| Content hash (`git hash-object`) | `4830d9fe5bb010a96ae7c513c547914288e7980b` |
| Date | 2026-11-27 |
| Approved by | requester |
| Requester's words (verbatim) | `approve 001 v2` |

The approval covers this exact content only. If `spec-v2.md` changes, its hash will no longer match. Any new revision returns the work item to stage 4 (spec review).

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-27 | n/a (written by requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-27 | claude-opus-5-5 | manual (pre-`/spec`) |
| 3. Specification | [spec-v1.md](spec-v1.md) (commit `edc105c`) | 2026-11-27 | claude-opus-5-5 | manual (pre-`/spec`) |
| 4. Spec review | [review-v1.md](review-v1.md): changes requested, open questions answered | 2026-11-27 | n/a (requester) | n/a |
| 3. Specification | [spec-v2.md](spec-v2.md) | 2026-11-27 | claude-opus-5-5 | manual (pre-`/spec`) |
| 4. Spec review | Approval of spec-v2 (above) | 2026-11-27 | n/a (requester) | n/a |
| 5. Implementation | Commit `19587e8` on `feature/001-spec-command`; developer smoke runs (below) | 2026-11-27 | claude-opus-5-5 | n/a (implements the workflow) |
| 6. Code review | Commit `19587e8` approved ("approved") | 2026-11-27 | n/a (requester) | n/a |
| 7. Verification | [verification/report.md](verification/report.md); runs [A](verification/run-A/) and [B](verification/run-B/): replies, environment, outputs | 2026-11-27 | claude-opus-5-5 (executors and checker: separate fresh subagents) | skill at `19587e8` |
| 5. Implementation (fix) | Commit `08db389`: fixes for verification defects 1, 2, 3, 5, 6 | 2026-11-27 | claude-opus-5-5 | n/a |
| 6. Code review (fix round) | Commit `08db389` approved ("approve") | 2026-11-27 | n/a (requester) | n/a |
| 7. Verification (round 2) | [verification/round-2/report.md](verification/round-2/report.md); runs A, B, C with a snapshot after every step | 2026-11-27 | claude-opus-5-5 (executors and checker: separate fresh subagents) | skill at `08db389` |
| 8. Product review | [product-review/](product-review/README.md): smoke tests 1 and 2 run by the requester in fresh projects; accepted ("Accept") | 2026-11-27 | claude-opus-5-5 (requester's sessions) | skill at `08db389` |
| 9. Ship | Tag `spec-v0.1.0` → `08db389`; `feature/001-spec-command` merged into `main` (`--no-ff`) | 2026-11-27 | n/a (requester approved) | skill at `08db389` |

### Developer smoke runs (implementation stage, not verification)

These ran before `19587e8`, against an earlier draft of the skill. Each one was a separate subagent in an empty folder that wasn't a Git repository and contained only the skill files. Each agent was given only the commands to run, not the expected results. The outputs were in a temporary folder and are not kept.

- **Smoke test 1** (create, revise, "looks good", approve): passed AC1, 2, 6, 8, 9, 10 and 12 on inspection.
  - v1 asked about absent value, zero and line removal.
  - v1 was unchanged after revising.
  - review-v1 kept the feedback verbatim.
  - v2 recorded the answer as a decision with source review-v1.
  - "looks good" recorded nothing.
  - The approval hash matched `git hash-object`.
- **Smoke test 2** (decided rules): passed AC1, 5, 7 and 12 on inspection. The three rules became decisions with source "request", and no question re-asked them.
- **Gaps found and fixed in `19587e8`:**
  - a stretched reading (re-saving) was labeled `[Decided]`
  - criteria that depended on proposed defaults had no label
  - open questions were renumbered, which broke links from `idea.md`
  - it was unclear what approving a revision with open questions means
  - the approve command form and the evidence-row labels were ambiguous

  The final skill hasn't been re-run. Stage 7 verification should run both smoke tests in a fresh session against `19587e8`.

## History

- 2026-11-27: work item created; spec-v1 drafted.
- 2026-11-27: initial commit `edc105c`.
- 2026-11-27: review-v1 received (6 answers, no approval); spec-v2 drafted.
- 2026-11-27: spec-v2 approved (`4830d9fe`); spec review gate passed; implementation is next.
- 2026-11-27: approved spec committed on `main` (`35596ce`); branch `feature/001-spec-command` created; `/spec` implemented in `19587e8`; waiting for code review.
- 2026-11-27: code review approved `19587e8` ("approved"); verification is next.
- 2026-11-27: verification of `19587e8`: 12 PASS, 1 PARTIAL (AC11, evidence gap), 6 minor defects; waiting for the requester's decision.
- 2026-11-27: requester chose "Fix first"; defects fixed in `08db389`; back to code review.
- 2026-11-27: code review approved `08db389` ("approve"); verification round 2 started.
- 2026-11-27: verification round 2 of `08db389`: 12 PASS, 1 PARTIAL (AC1, NNN+1 case not exercised this round), round-1 defects fixed, 1 new minor defect; waiting for the requester's decision.
- 2026-11-27: requester chose product review ("product review"); fresh projects prepared at `H:\dev\spec-product-review-001\`.
- 2026-11-27: product review of `08db389` accepted ("Accept"); outputs saved in `product-review/`; ship is next, waiting for the requester to approve the tag and merge.
- 2026-11-27: requester approved ship (tag `spec-v0.1.0`, merge commit); tagged `08db389`; branch merged into `main`; monitoring started.
