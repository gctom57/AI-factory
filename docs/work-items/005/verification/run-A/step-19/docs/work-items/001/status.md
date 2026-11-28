# 001 — Status

- **Title:** Clear the quantity on an order line
- **Current stage:** 9. Ship
- **Next actor:** requester: approve the release of commit 404e30a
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
| 6. Code review | [feedback/code-review-eaca20d.md](feedback/code-review-eaca20d.md), round 1: commit `eaca20d`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 6. Code review | [feedback/code-review-eaca20d.md](feedback/code-review-eaca20d.md), round 2: commit `eaca20d`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 6. Code review | [feedback/code-review-404e30a.md](feedback/code-review-404e30a.md), round 1: commit `404e30a`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 7. Verification | [feedback/verification-404e30a.md](feedback/verification-404e30a.md), round 1: commit `404e30a`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 8. Product review | [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md), round 1: commit `404e30a`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 8. Product review | [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md), round 2: commit `404e30a`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |
| 8. Product review | [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md), round 3: commit `404e30a`, approved | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | eaca20d |

## History

- 2026-11-27: spec-v2 approved; implementation started.
- 2026-11-28: code review of `eaca20d`, round 1: changes requested (recorded with /gate in [feedback/code-review-eaca20d.md](feedback/code-review-eaca20d.md)); stage 5. Implementation.
- 2026-11-28: code review of `eaca20d`, round 2: changes requested (recorded with /gate in [feedback/code-review-eaca20d.md](feedback/code-review-eaca20d.md)); stage 5. Implementation.
- 2026-11-28: code review of `404e30a`, round 1: approved (recorded with /gate in [feedback/code-review-404e30a.md](feedback/code-review-404e30a.md)); stage 7. Verification.
- 2026-11-28: verification of `404e30a`, round 1: approved (recorded with /gate in [feedback/verification-404e30a.md](feedback/verification-404e30a.md)); stage 8. Product review.
- 2026-11-28: product review of `404e30a`, round 1: changes requested (recorded with /gate in [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md)); stage 5. Implementation.
- 2026-11-28: product review of `404e30a`, round 2: changes requested (recorded with /gate in [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md)); stage 5. Implementation.
- 2026-11-28: product review of `404e30a`, round 3: approved (recorded with /gate in [feedback/product-review-404e30a.md](feedback/product-review-404e30a.md)); stage 9. Ship.
