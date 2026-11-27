# 001 — Specification v2: Clear the quantity on an order line

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v2. Supersedes [spec-v1.md](spec-v1.md) after [review-v1.md](review-v1.md).
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** unknown

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v1

1. Open question 1 is answered: clearing stores an absent value (option (a)). It moved to *Decisions* and left *Open questions*. Example 1 now shows only this outcome. Reason: review-v1, "Clearing stores an absent value."
2. New decision: clearing never removes the line; removing a line stays a separate action. The *Out of scope* item about removing lines no longer depends on open question 1. Reason: review-v1, "Removing the line stays a separate action."
3. The proposed default that a cleared quantity is kept after saving and reopening is now covered by the decision in change 1, because the absent value is stored. It was removed from *Proposed defaults*. Reason: review-v1, "Clearing stores an absent value."
4. Acceptance criteria 2 and 3 were restructured. Criterion 2 is now unlabeled: after clearing, saving and reopening, the line is still in the order and shows no quantity (neither the old value nor 0). It follows from the two decisions. Criterion 3 is a new `[Proposed]` criterion covering only how the absent value is displayed (an empty quantity field), which the requester hasn't decided. Reason: review-v1 decided what is stored and that the line stays, but not how the absent value is displayed.
5. Open question 2, Example 2 and in-scope item 3 no longer say "only if question 1 is (a)", because question 1 was answered (a). Question 2 is still open. Its option (c) now notes that dropping the line automatically may conflict with the new decision that removing the line stays a separate action. Reason: review-v1, "Clearing stores an absent value." and "Removing the line stays a separate action."

## Intended user

Someone editing an existing order who wants to clear the quantity on one of its lines. The request doesn't say which role this is or why the quantity needs clearing; the repository has no code that shows it (unknown).

## Example input and output

### Example 1: Clearing a line's quantity

**Input**
An order has line A, "Blue mug", quantity 5, unit price 8.00, line total 40.00. The user clears line A's quantity and saves.

**Output**
Line A is still in the order and has no quantity: it shows neither 5 nor 0. [Proposed] The quantity field is shown empty.

### Example 2: Effect on the order

**Input**
The order has line A, "Blue mug", quantity 5 × 8.00 = 40.00, and line B, "Tea towel", quantity 2 × 3.50 = 7.00. Order total 47.00. The user clears line A's quantity, saves, and then tries to submit the order.

**Output** (depends on open question 2; shown for the proposed default)
After saving and reopening, line A shows an empty quantity and no line total; line B is unchanged; the order total shows 7.00. Submitting is refused with a message naming line A as needing a quantity.

## Scope

### In scope
1. Clearing the quantity of one line on an existing order.
2. Showing the cleared state, and keeping it after saving and reopening.
3. How a line with no quantity affects the order total and submission.

### Out of scope
- Clearing other fields of a line (product, price, discount).
- Clearing quantities on several lines at once.
- Undo of a clear, beyond typing a quantity again.
- Changing who may edit orders.
- Removing lines. Removing a line stays a separate action, and clearing never removes one.

## Decisions

- **[Decided]** The user can clear the quantity on an order line. *(source: request: "Let me clear the quantity on an order line.")*
- **[Decided]** Clearing stores an absent value: the line keeps no quantity, not 0. The stored absent value is what the order has after saving and reopening. *(source: review-v1: "Clearing stores an absent value.")*
- **[Decided]** Clearing doesn't remove the line. Removing the line stays a separate action. *(source: review-v1: "Removing the line stays a separate action.")*

## Proposed defaults

- **[Proposed]** The user clears the quantity by emptying the quantity field; no separate "clear" button. It's the smallest change and matches how a field is usually cleared.
- **[Proposed]** An absent quantity is shown as an empty quantity field. It's the most direct way to show "no value" and can't be mistaken for 0.
- **[Proposed]** Clearing is available on any order line the user can already edit, with no new permission rules. The request mentions no restrictions.
- **[Proposed]** Clearing a quantity changes only that line's quantity (and anything derived from it, such as totals); the line's other fields and the other lines stay as they were. The request names only the quantity of one line.

## Acceptance criteria

1. **Old quantity is gone.** Given an order line showing quantity 5, when the user clears its quantity, then the line no longer shows quantity 5.
2. **Line stays with no quantity.** Given an order line with quantity 5, when the user clears its quantity and the order is saved, closed and reopened, then the line is still in the order and its quantity shows neither 5 nor 0.
3. **[Proposed] Shown as empty.** Given the line from criterion 2 after saving and reopening, when the user looks at it, then its quantity field is empty.
4. **[Proposed] Nothing else changes.** Given an order with line A ("Blue mug", quantity 5, unit price 8.00) and line B ("Tea towel", quantity 2), when line A's quantity is cleared and the order is saved and reopened, then line A still shows "Blue mug" and unit price 8.00, and line B still shows quantity 2.
5. **[Proposed] Totals ignore the cleared line.** Given the order from Example 2 (total 47.00), when line A's quantity is cleared and the order is saved and reopened, then line A shows no line total and the order total shows 7.00.
6. **[Proposed] Can't submit with an empty quantity.** Given an order with a line whose quantity is empty, when the user tries to submit the order, then the order is not submitted and a message names that line as needing a quantity or removal. (Whether the product has a submit step is unknown; if it doesn't, this criterion doesn't apply.)
7. **[Proposed] A quantity can be entered again.** Given a line with an empty quantity, when the user enters quantity 3 and saves, then after reopening the line shows quantity 3.

## Open questions

2. **What a line with no quantity means for the order.**
   - (a) It counts as nothing in the totals, and the order can't be submitted until every line has a quantity or is removed.
   - (b) It counts as nothing in the totals, and the order can be submitted; the line is submitted with no quantity.
   - (c) It counts as nothing in the totals, and on submit the line is dropped automatically. This removes lines without the separate remove action, so it may conflict with the decision that removing the line stays a separate action (review-v1).
   [Proposed] (a), because a submitted line with no quantity leaves whoever fulfils the order without an answer, and dropping it silently could lose something the user meant to order.
