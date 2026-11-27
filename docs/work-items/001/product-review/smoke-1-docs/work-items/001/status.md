# 001 — Status

- **Title:** Clear the quantity on an order line
- **Current stage:** 5. Implementation (not started)
- **Next actor:** Claude, when the requester starts implementation, on branch feature/001-clear-order-line-quantity
- **Latest revision:** [spec-v2.md](spec-v2.md)
- **Approved revision:** spec-v2, see Approval

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/001/spec-v2.md` |
| Content hash (`git hash-object`) | `fa05dc8917a0f95b660507c720a53d79ce675926` |
| Date | 2026-11-27 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 001 approve v2` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).
This approval accepts the revision's proposed defaults, including the proposed answer to its 1 open question.

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | [idea.md](idea.md#original-request) | 2026-11-27 | n/a (requester) | n/a |
| 2. Triage | [idea.md](idea.md#triage) | 2026-11-27 | claude-opus-5-5 | unknown |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-27 | claude-opus-5-5 | unknown |
| 4. Spec review | [review-v1.md](review-v1.md): changes requested | 2026-11-27 | n/a (requester) | n/a |
| 3. Specification | [spec-v2.md](spec-v2.md) | 2026-11-27 | claude-opus-5-5 | unknown |
| 4. Spec review | Approval of spec-v2 (see Approval) | 2026-11-27 | n/a (requester) | n/a |

## History

- 2026-11-27: Request received and triaged as a product idea. spec-v1 drafted with 2 open questions. Awaiting requester review.
- 2026-11-27: Requester reviewed spec-v1 (review-v1): clearing stores an absent value, and removing the line stays a separate action. spec-v2 drafted with 1 open question. Awaiting requester review.
- 2026-11-27: Requester approved spec-v2 (hash `fa05dc8`) with `/spec 001 approve v2`, accepting its proposed defaults and the proposed answer to open question 2. Moved to stage 5, implementation not started.
