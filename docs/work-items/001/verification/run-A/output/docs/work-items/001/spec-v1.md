# 001 — Specification v1: Clear the quantity on an order line

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v1 (draft, not approved)
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** unknown

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

A person editing an order who has entered a quantity on a line and wants to take that quantity back.

## Example input and output

### Example 1: Clear the quantity of one line

**Input**
An order has two lines: "Widget A, quantity 5, unit price 10.00" and "Widget B, quantity 2, unit price 3.00". The person clears the quantity of Widget A, saves the order, and reopens it.

**Output**
Depends on open question 1:
- (a) absent value: Widget A is still on the order and its quantity field is empty. Order total 6.00.
- (b) zero: Widget A is still on the order with quantity 0. Order total 6.00.
- (c) remove the line: Widget A is no longer on the order. Order total 6.00.

In every case Widget B still shows quantity 2.

## Scope

### In scope
1. Clearing the quantity of an existing order line.
2. What a cleared quantity looks like after saving and reopening the order.

### Out of scope
- Any other change to how order lines are added or removed (whether clearing itself removes the line is open question 1).
- Bulk clearing of several lines at once.
- Changing which orders can be edited.

## Decisions

- **[Decided]** The person editing an order can clear the quantity on an order line *(source: request: "Let me clear the quantity on an order line.")*

## Proposed defaults

- **[Proposed]** Clearing is done by emptying the line's existing quantity field; there is no separate "clear" button. It's the smallest change that delivers the request.
- **[Proposed]** If a line has no quantity, its line total is shown empty and it adds nothing to the order total. Without a quantity no amount can be computed, and showing 0.00 would look like a real zero.
- **[Proposed]** Clearing is available wherever the quantity can be edited today. The request doesn't ask to change which orders are editable.

## Acceptance criteria

1. **Clearing is possible.** Given an order with the line "Widget A, quantity 5", when the person clears that line's quantity and saves the order, then after reopening the order it no longer shows quantity 5 for Widget A.
2. **[Proposed] Cleared quantity stays absent.** Given an order with the line "Widget A, quantity 5", when the person clears that line's quantity, saves the order and reopens it, then Widget A is still on the order and its quantity field is empty (not 0).
3. **[Proposed] Totals with a cleared quantity.** Given an order with "Widget A, quantity 5, unit price 10.00" and "Widget B, quantity 2, unit price 3.00", when the person clears Widget A's quantity, saves the order and reopens it, then Widget A's line total is empty, Widget B still shows quantity 2, and the order total is 6.00.

## Open questions

1. **What clearing stores.** When the person clears a line's quantity and saves, what does the order hold?
   - (a) An absent value: the line stays, and its quantity is empty after saving and reopening. "Not entered" stays distinct from 0.
   - (b) Zero: the line stays and shows quantity 0 after saving and reopening. There is no "empty" state, and clearing does the same as typing 0.
   - (c) Remove the line: the line is gone after saving and reopening. Clearing becomes a way to delete lines.
   [Proposed] (a), because "clear" most directly reads as emptying the field, whereas (b) duplicates typing 0 and (c) merges clearing with removing a line.
