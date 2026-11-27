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

A person editing an order who wants an order line to have no quantity, for example because the quantity isn't known yet, without typing a placeholder number and without removing the line.

## Example input and output

### Example 1: Clear a quantity and save

**Input**
Order with one line: product "Blue mug", quantity 5, unit price 4.00, line total 20.00. The user empties the quantity field and saves the order.

**Output** (depends on open question 1)
- (a) No value [Proposed]: after reopening, the line "Blue mug" is shown with an empty quantity field and an empty line total. The order total no longer includes 20.00.
- (b) Zero: after reopening, the line shows quantity 0 and line total 0.00.
- (c) Remove line: after reopening, the order has no "Blue mug" line.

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
- Removing or adding order lines, beyond what open question 1 decides.
- Clearing other line fields (product, price, discount).
- Clearing quantities on orders that can't be edited today (for example, already submitted or shipped orders).
- Bulk-clearing quantities on several lines at once.
- What fulfilment, invoicing, stock reservation or reporting do with a line that has no quantity.

## Decisions

- **[Decided]** The user can clear the quantity on an order line. *(source: request: "Let me clear the quantity on an order line.")*

## Proposed defaults

- **[Proposed]** The user clears the quantity by emptying the quantity field. No separate "clear" button. This is the most direct way to "clear" a field and needs no new control.
- **[Proposed]** Under open question 1 option (a), a line with no quantity shows an empty line total (not 0.00), and contributes nothing to the order total. Showing 0.00 would suggest a quantity of zero was entered.
- **[Proposed]** Clearing is available on every line of an order the user can edit, with no extra permission. The request names no restriction.

## Acceptance criteria

1. **Clearing removes the shown quantity.** Given an editable order with a line showing quantity 5, when the user clears that line's quantity, then the line no longer shows quantity 5.
2. **[Proposed] Cleared quantity survives saving.** Given an editable order with a line "Blue mug", quantity 5, when the user empties the quantity field, saves, and reopens the order, then the "Blue mug" line is still present, its quantity field is empty, and it shows no line total.
3. **[Proposed] Order total excludes a cleared line.** Given an order with lines "Blue mug" (quantity 5, unit price 4.00) and "Red plate" (quantity 2, unit price 6.00), when the user clears the "Blue mug" quantity, saves, and reopens the order, then the order total shown is 12.00.
4. **[Proposed] Quantity can be entered again.** Given a saved order whose "Blue mug" line (unit price 4.00) has no quantity, when the user enters 3, saves, and reopens the order, then the line shows quantity 3 and line total 12.00.

## Open questions

1. **What "clear" stores.** When the user clears a line's quantity, what does the line become?
   - (a) No value: the line stays, with an empty quantity. The product needs a "no quantity" state that is shown, saved and reloaded.
   - (b) Zero: the line stays with quantity 0. No new state is needed, but "cleared" and "deliberately zero" look the same.
   - (c) Remove the line: clearing the quantity deletes the line. No "no quantity" state exists, and the line's other details are lost.
   [Proposed] (a), because "clear" most literally means leaving the field empty, and (b) and (c) are already possible as "enter 0" or "remove the line" in most order editors.
2. **Saving with a cleared quantity.** Can the order be saved while a line has no quantity? (Only relevant if question 1 is answered (a).)
   - (a) Yes: the order saves and reopens with the quantity still empty.
   - (b) No: the user can empty the field while editing, but saving is blocked with a message until a quantity is entered. Nothing about a "no quantity" line is ever stored.
   [Proposed] (a), because the request asks to clear the quantity, and a clear that can't be saved would leave the user with the same problem as today.
