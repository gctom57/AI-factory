# 001 — Specification v1: Clear the quantity on an order line

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** unknown

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

Someone editing an existing order who wants to clear the quantity on one of its lines. The request doesn't say which role this is or why the quantity needs clearing; the repository has no code that shows it (unknown).

## Example input and output

### Example 1: Clearing a line's quantity

**Input**
An order has line A, "Blue mug", quantity 5, unit price 8.00, line total 40.00. The user clears line A's quantity and saves.

**Output** (depends on open question 1)
- (a) No quantity [Proposed]: line A is still in the order and its quantity field is empty, not 0.
- (b) Zero: line A is still in the order and shows quantity 0, line total 0.00.
- (c) Remove: line A is no longer in the order.

### Example 2: Effect on the order (only if open question 1 is answered (a))

**Input**
The order has line A, "Blue mug", quantity 5 × 8.00 = 40.00, and line B, "Tea towel", quantity 2 × 3.50 = 7.00. Order total 47.00. The user clears line A's quantity, saves, and then tries to submit the order.

**Output** (depends on open question 2; shown for the proposed default)
After saving and reopening, line A shows an empty quantity and no line total; line B is unchanged; the order total shows 7.00. Submitting is refused with a message naming line A as needing a quantity.

## Scope

### In scope
1. Clearing the quantity of one line on an existing order.
2. Showing the cleared state, and keeping it after saving and reopening.
3. How a cleared line affects the order total and submission (if a cleared line has no quantity).

### Out of scope
- Clearing other fields of a line (product, price, discount).
- Clearing quantities on several lines at once.
- Undo of a clear, beyond typing a quantity again.
- Changing who may edit orders.
- Removing lines in general (unless open question 1 is answered (c)).

## Decisions

- **[Decided]** The user can clear the quantity on an order line. *(source: request: "Let me clear the quantity on an order line.")*

## Proposed defaults

- **[Proposed]** The user clears the quantity by emptying the quantity field; no separate "clear" button. It's the smallest change and matches how a field is usually cleared.
- **[Proposed]** Clearing is available on any order line the user can already edit, with no new permission rules. The request mentions no restrictions.
- **[Proposed]** Clearing a quantity changes only that line's quantity (and anything derived from it, such as totals); the line's other fields and the other lines stay as they were. The request names only the quantity of one line.
- **[Proposed]** A cleared quantity is kept after saving and reopening the order. A clear that's lost on reopening wouldn't let the requester see the problem solved.

## Acceptance criteria

1. **Old quantity is gone.** Given an order line showing quantity 5, when the user clears its quantity, then the line no longer shows quantity 5.
2. **[Proposed] Cleared means empty.** Given an order line with quantity 5, when the user empties the quantity field and saves, then the line is still in the order and its quantity field is empty (not 0).
3. **[Proposed] Survives reopening.** Given the line from criterion 2 has been saved with an empty quantity, when the order is closed and reopened, then the line is still there and its quantity field is still empty.
4. **[Proposed] Nothing else changes.** Given an order with line A ("Blue mug", quantity 5, unit price 8.00) and line B ("Tea towel", quantity 2), when line A's quantity is cleared and the order is saved and reopened, then line A still shows "Blue mug" and unit price 8.00, and line B still shows quantity 2.
5. **[Proposed] Totals ignore the cleared line.** Given the order from Example 2 (total 47.00), when line A's quantity is cleared and the order is saved and reopened, then line A shows no line total and the order total shows 7.00.
6. **[Proposed] Can't submit with an empty quantity.** Given an order with a line whose quantity is empty, when the user tries to submit the order, then the order is not submitted and a message names that line as needing a quantity or removal. (Whether the product has a submit step is unknown; if it doesn't, this criterion doesn't apply.)
7. **[Proposed] A quantity can be entered again.** Given a line with an empty quantity, when the user enters quantity 3 and saves, then after reopening the line shows quantity 3.

## Open questions

1. **What "clear" means.** When the user clears a line's quantity, what happens to the line?
   - (a) The line stays with no quantity: the field shows empty. Introduces a "no quantity" state that totals and submission must handle (see question 2).
   - (b) The quantity becomes 0: the line stays and shows 0. No new state, but a 0 is indistinguishable from a deliberately ordered zero.
   - (c) The line is removed: clearing works like deleting the line. The line and its product disappear from the order.
   [Proposed] (a), because "clear" most literally means empty, and (b) and (c) are already possible by typing 0 or deleting the line, if the product allows those.

2. **What a line with no quantity means for the order** (only if question 1 is (a)).
   - (a) It counts as nothing in the totals, and the order can't be submitted until every line has a quantity or is removed.
   - (b) It counts as nothing in the totals, and the order can be submitted; the line is submitted with no quantity.
   - (c) It counts as nothing in the totals, and on submit the line is dropped automatically.
   [Proposed] (a), because a submitted line with no quantity leaves whoever fulfils the order without an answer, and dropping it silently could lose something the user meant to order.
