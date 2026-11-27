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

1. Open question 1 is answered: a cleared quantity is stored as an absent value. It moved to *Decisions*. Reason: review-v1, "Clearing stores an absent value."
2. Added the decision that clearing the quantity doesn't remove the line, and that removing a line stays a separate action. Reason: review-v1, "Removing the line stays a separate action."
3. Example 1 now shows a single outcome for what clearing stores. Its remaining variants follow open question 2 (saving). Reason: open question 1 is decided (review-v1).
4. Acceptance criterion 1 is stricter and stays unlabeled: after clearing, the line is still present with an empty quantity field. Reason: both parts now follow from decisions in review-v1.
5. *Out of scope*: the removing-lines entry now cites the decision instead of pointing to open question 1. Reason: review-v1.
6. Open question 2 no longer says it depends on question 1, and keeps its number. Reason: question 1 was answered with option (a) (review-v1).

## Intended user

A person editing an order who wants an order line to have no quantity, for example because the quantity isn't known yet, without typing a placeholder number and without removing the line.

## Example input and output

### Example 1: Clear a quantity and save

**Input**
Order with one line: product "Blue mug", quantity 5, unit price 4.00, line total 20.00. The user empties the quantity field and saves the order.

**Output**
While editing, the "Blue mug" line stays on the order with an empty quantity field. What happens on save depends on open question 2:
- (a) Saving allowed [Proposed]: after reopening, the line "Blue mug" is shown with an empty quantity field and an empty line total. The order total no longer includes 20.00.
- (b) Saving blocked: the save is refused with a message asking for a quantity, and the order keeps its last saved state (quantity 5) until a quantity is entered.

### Example 2: Enter a quantity again

**Input**
The "Blue mug" line from Example 1, with its quantity cleared. The user enters 3 and saves.

**Output**
After reopening, the line shows quantity 3 and line total 12.00.

## Scope

### In scope
1. Clearing the quantity of an existing line on an order the user can already edit.
2. How a cleared quantity is shown on the line, before and after saving and reopening.
3. Entering a quantity again on a line whose quantity was cleared.

### Out of scope
- Removing or adding order lines. Removing a line stays a separate action from clearing its quantity (see *Decisions*).
- Clearing other line fields (product, price, discount).
- Clearing quantities on orders that can't be edited today (for example, already submitted or shipped orders).
- Bulk-clearing quantities on several lines at once.
- What fulfilment, invoicing, stock reservation or reporting do with a line that has no quantity.

## Decisions

- **[Decided]** The user can clear the quantity on an order line. *(source: request: "Let me clear the quantity on an order line.")*
- **[Decided]** Clearing stores an absent value: the line has no quantity, not zero. *(source: review-v1: "Clearing stores an absent value.")*
- **[Decided]** Clearing the quantity doesn't remove the line. Removing the line stays a separate action. *(source: review-v1: "Removing the line stays a separate action.")*

## Proposed defaults

- **[Proposed]** The user clears the quantity by emptying the quantity field. No separate "clear" button. This is the most direct way to "clear" a field and needs no new control.
- **[Proposed]** A line with no quantity shows an empty line total (not 0.00), and contributes nothing to the order total. Showing 0.00 would suggest a quantity of zero was entered.
- **[Proposed]** Clearing is available on every line of an order the user can edit, with no extra permission. The request names no restriction.

## Acceptance criteria

1. **Clearing leaves the line with no quantity.** Given an editable order with a line "Blue mug" showing quantity 5, when the user clears that line's quantity, then the "Blue mug" line is still on the order and its quantity field is empty (it doesn't show 5 or 0).
2. **[Proposed] Cleared quantity survives saving.** Given an editable order with a line "Blue mug", quantity 5, when the user empties the quantity field, saves, and reopens the order, then the "Blue mug" line is still present, its quantity field is empty, and it shows no line total.
3. **[Proposed] Order total excludes a cleared line.** Given an order with lines "Blue mug" (quantity 5, unit price 4.00) and "Red plate" (quantity 2, unit price 6.00), when the user clears the "Blue mug" quantity, saves, and reopens the order, then the order total shown is 12.00.
4. **[Proposed] Quantity can be entered again.** Given a saved order whose "Blue mug" line (unit price 4.00) has no quantity, when the user enters 3, saves, and reopens the order, then the line shows quantity 3 and line total 12.00.

## Open questions

2. **Saving with a cleared quantity.** Can the order be saved while a line has no quantity?
   - (a) Yes: the order saves and reopens with the quantity still empty.
   - (b) No: the user can empty the field while editing, but saving is blocked with a message until a quantity is entered. Nothing about a "no quantity" line is ever stored.
   [Proposed] (a), because the request asks to clear the quantity and review-v1 says clearing "stores an absent value", and a clear that can't be saved would store nothing.
