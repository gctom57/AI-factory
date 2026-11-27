# 001 — Status

- **Title:** `/spec`, request → reviewable specification
- **Current stage:** 5. Implementation (not started)
- **Next actor:** Claude, when the requester starts the next session. Implement [spec-v2.md](spec-v2.md) on branch `feature/001-spec-command`, then hand over for code review.
- **Latest revision:** [spec-v2.md](spec-v2.md)
- **Approved revision:** see the approval record below
- **Planned branch:** `feature/001-spec-command` (not created yet)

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

## History

- 2026-11-27: work item created; spec-v1 drafted.
- 2026-11-27: initial commit `edc105c`.
- 2026-11-27: review-v1 received (6 answers, no approval); spec-v2 drafted.
- 2026-11-27: spec-v2 approved (`4830d9fe`); spec review gate passed; implementation is next.
