# 001 — Status

- **Title:** Clear the quantity on an order line
- **Current stage:** 9. Ship
- **Next actor:** requester: approve the release of commit 5ea1f26
- **Latest revision:** [spec-v2.md](spec-v2.md)
- **Approved revision:** spec-v2, see Approval

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/001/spec-v2.md` |
| Content hash (`git hash-object`) | `0000000000000000000000000000000000000000` |
| Date | 2026-11-27 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 001 approve v2` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-27 | n/a (requester) | n/a |
| 4. Spec review | Approval of spec-v2 (see Approval) | 2026-11-27 | n/a (requester) | n/a |
| 6. Code review | [feedback/code-review-1bd3508.md](feedback/code-review-1bd3508.md), round 1: commit `1bd3508`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 6. Code review | [feedback/code-review-1bd3508.md](feedback/code-review-1bd3508.md), round 2: commit `1bd3508`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 6. Code review | [feedback/code-review-5ea1f26.md](feedback/code-review-5ea1f26.md), round 1: commit `5ea1f26`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 6. Code review | [feedback/code-review-5ea1f26.md](feedback/code-review-5ea1f26.md), round 2: commit `5ea1f26`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 7. Verification | [feedback/verification-5ea1f26.md](feedback/verification-5ea1f26.md), round 1: commit `5ea1f26`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 7. Verification | [feedback/verification-1bd3508.md](feedback/verification-1bd3508.md), round 1: commit `1bd3508`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 8. Product review | [feedback/product-review-1bd3508.md](feedback/product-review-1bd3508.md), round 1: commit `1bd3508`, changes requested | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |
| 8. Product review | [feedback/product-review-5ea1f26.md](feedback/product-review-5ea1f26.md), round 1: commit `5ea1f26`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | bb93221 |

## History

- 2026-11-27: spec-v2 approved; implementation started.
- 2026-11-27: code review of `1bd3508`, round 1: changes requested (recorded with /gate in [feedback/code-review-1bd3508.md](feedback/code-review-1bd3508.md)); stage 5. Implementation.
- 2026-11-27: code review of `1bd3508`, round 2: changes requested (recorded with /gate in [feedback/code-review-1bd3508.md](feedback/code-review-1bd3508.md)); stage 5. Implementation.
- 2026-11-27: code review of `5ea1f26`, round 1: changes requested (recorded with /gate in [feedback/code-review-5ea1f26.md](feedback/code-review-5ea1f26.md)); stage 5. Implementation.
- 2026-11-27: code review of `5ea1f26`, round 2: approved (recorded with /gate in [feedback/code-review-5ea1f26.md](feedback/code-review-5ea1f26.md)); stage 7. Verification.
- 2026-11-27: verification of `5ea1f26`, round 1: changes requested (recorded with /gate in [feedback/verification-5ea1f26.md](feedback/verification-5ea1f26.md)); stage 5. Implementation.
- 2026-11-27: verification of `1bd3508`, round 1: approved (recorded with /gate in [feedback/verification-1bd3508.md](feedback/verification-1bd3508.md)); stage 8. Product review.
- 2026-11-27: product review of `1bd3508`, round 1: changes requested (recorded with /gate in [feedback/product-review-1bd3508.md](feedback/product-review-1bd3508.md)); stage 5. Implementation.
- 2026-11-27: product review of `5ea1f26`, round 1: approved (recorded with /gate in [feedback/product-review-5ea1f26.md](feedback/product-review-5ea1f26.md)); stage 9. Ship.
