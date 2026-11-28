# 005 — Status

- **Title:** /gate replies with the approve command for approval-only feedback
- **Current stage:** 10. Monitor
- **Next actor:** requester. Use `/gate` at real gates. If a problem shows up, report it, and it becomes a new work item that links back to 005. Watch especially for the known minor issues below.
- **Shipped:** annotated tag `gate-v0.2.0` on `ed81745`, created 2026-11-28 after the requester approved the release ("approve the release"). The tag name and merge commit follow 002's release (`gate-v0.1.0`). `feature/005-gate-approval-only-feedback` was merged into `main` with `--no-ff`. Nothing has been pushed; there is no remote.
- **Known minor issues going in:** smoke test 4's feedback ("the total is right … the label is cut off") may now be read as approval with a remark, so a run could record nothing where the checklist expects `changes requested`, which would also affect smoke test 5; smoke tests 1 to 6 were not re-run at `ed81745`; the approval-only reading has no fixed word list, so borderline wording can be read differently between runs; smoke test 7's first `approve, but rename the folder` run starts at stage 5 and its `lgtm` run doesn't check the reply's command. See [verification/report.md](verification/report.md) sections 4 and 5.
- **Product review outcome:** the three projects at `H:\dev\gate-product-review-005\` were unchanged when checked before shipping (no feedback files, no new commits), so no product-review outputs were saved.
- **Product review setup:** `H:\dev\gate-product-review-005\`. Skill extracted with `git archive ed81745` into `project-st7/` (smoke test 7; C1 `362271f`, C2 `9a09090`), `project-git/` (smoke tests 1 to 5; C1 `d6ceefe`, C2 `750675e`) and `project-nogit/` (smoke test 6, not a Git repository). Blob IDs match `ed81745` (SKILL.md `9f5c6388`, template `3a3000af`, fixture `718f88b7`). `CHECKLIST.md` is `tests/smoke/gate/README.md` at `ed81745` (`6414774b`). `README.md` lists the known issues from verification, including the smoke test 4 risk.
- **Candidate for code review:** `ed81745` on `feature/005-gate-approval-only-feedback`, subject "Work item 005: /gate replies with the approve command for approval-only feedback" (`.claude/skills/gate/SKILL.md`, `tests/smoke/gate/README.md`). Its parent `30f7041` holds this work item's records up to the developer smoke run.
- **Branch:** `feature/005-gate-approval-only-feedback` (from `main` at `3706955`)
- **Implementation state:** committed on the branch as `ed81745`. `.claude/skills/gate/SKILL.md`: approval-only check added at the start of section 4 (after the checks in sections 1 to 3), with its reply and the remark line; *Outcome* rule, usage text, intro and section 6 adjusted to match. `tests/smoke/gate/README.md`: smoke test 7 added for 005's criteria.
- **Latest revision:** [spec-v1.md](spec-v1.md)
- **Approved revision:** spec-v1, see Approval

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/005/spec-v1.md` |
| Content hash (`git hash-object`) | `c6d68dfd78e9e67b22d79600660487c44748256e` |
| Date | 2026-11-28 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 005 approve v1` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
This approval accepts the revision's proposed defaults, including the proposed answers to its 2 open questions.

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-28 | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-28 | claude-opus-5-5 | 08db389 |
| 4. Spec review | Approval of spec-v1 (see Approval) | 2026-11-28 | n/a (requester) | n/a |
| 5. Implementation | `.claude/skills/gate/SKILL.md` and `tests/smoke/gate/README.md` on `feature/005-gate-approval-only-feedback` (uncommitted). Developer smoke run of smoke test 7 (one fresh subagent following the edited SKILL.md in a scratch Git project, not told the expected results; outputs not kept): all 14 runs as expected. `looks good`, `lgtm`, `approved`, `good enough for now`, `ok`, `Approved` and the remark case recorded nothing and replied with the exact command; the remark case added the remark line; running the suggested verification command recorded `approved` and stage `8. Product review`; `approve, but rename the folder` and `approved, but fix the clipped station label first` recorded `changes requested`; `APPROVE` recorded `approved`; a nonexistent commit got the "doesn't exist" error with no command; the usage shows the new sentence; Git state unchanged throughout | 2026-11-28 | claude-opus-5-5 (author); smoke run: separate subagent | n/a (implements the workflow) |
| 6. Code review | [feedback/code-review-ed81745.md](feedback/code-review-ed81745.md), round 1: commit `ed81745`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | ed81745 |
| 7. Verification | [verification/report.md](verification/report.md): AC1–12 PASS (AC3 sampled, not the full gate × wording matrix), 0 FAIL; 6 observations, 1 medium (smoke tests 1–6 not re-run at `ed81745`; smoke test 4's feedback may now read as approval with a remark), 5 low; recommends approval, with the medium observation addressed before release. Run [A](verification/run-A/): 19 steps in a scratch project made from a fresh clone at the candidate, with per-step `docs/` copies and snapshots | 2026-11-28 | claude-opus-5-5 (executor and checker: separate fresh subagents) | n/a (candidate `ed81745`) |
| 7. Verification | [feedback/verification-ed81745.md](feedback/verification-ed81745.md), round 1: commit `ed81745`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | ed81745 |
| 8. Product review | [feedback/product-review-ed81745.md](feedback/product-review-ed81745.md), round 1: commit `ed81745`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | ed81745 |
| 9. Ship | Tag `gate-v0.2.0` → `ed81745`; `feature/005-gate-approval-only-feedback` merged into `main` (`--no-ff`) | 2026-11-28 | n/a (requester approved) | n/a (`/gate` at `ed81745`) |

## History

- 2026-11-28: work item created with `/spec`; spec-v1 drafted; waiting for the requester's spec review.
- 2026-11-28: spec-v1 approved (`c6d68dfd`); spec review gate passed; implementation is next, on branch `feature/005-gate-approval-only-feedback`.
- 2026-11-28: implementation started at the requester's request; branch `feature/005-gate-approval-only-feedback` created from `main` (`3706955`); `/gate` skill and smoke tests changed (uncommitted).
- 2026-11-28: developer smoke run of smoke test 7: all 14 runs as expected; waiting for the requester to commit, then code review.
- 2026-11-28: records and implementation committed at the requester's request (`30f7041`, `ed81745`); committed spec-v1 matches the approved hash `c6d68dfd`; waiting for code review.
- 2026-11-28: code review of `ed81745`, round 1: approved (recorded with /gate in [feedback/code-review-ed81745.md](feedback/code-review-ed81745.md)); stage 7. Verification.
- 2026-11-28: verification of `ed81745`: 12 PASS, 0 FAIL; checker recommends approval, and suggests re-running smoke tests 1 to 6 and rewording smoke test 4's feedback before release; waiting for the requester's decision.
- 2026-11-28: verification of `ed81745`, round 1: approved (recorded with /gate in [feedback/verification-ed81745.md](feedback/verification-ed81745.md)); stage 8. Product review.
- 2026-11-28: product review prepared at `H:\dev\gate-product-review-005\` for `ed81745`; waiting for the requester.
- 2026-11-28: product review of `ed81745`, round 1: approved (recorded with /gate in [feedback/product-review-ed81745.md](feedback/product-review-ed81745.md)); stage 9. Ship.
- 2026-11-28: requester approved the release ("approve the release"); tagged `ed81745` as `gate-v0.2.0`; branch merged into `main`; monitoring started.
