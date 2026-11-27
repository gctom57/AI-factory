# 002 — Specification v1: Keep cleared and zero quantities distinct

- **Work item:** 002 ([idea](idea.md), [status](status.md))
- **Revision:** v1 (draft, not approved)
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** unknown

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

A person editing an order who needs a line's quantity to be either "not entered" or exactly 0, and needs the order to keep that difference after it's saved and reopened.

## Example input and output

### Example 1: Clear a quantity

**Input**
An order has the line "Widget A, quantity 5, unit price 10.00". The person clears Widget A's quantity, saves the order, and reopens it.

**Output**
Widget A is on the order with no quantity value: neither 5 nor 0.

### Example 2: Enter zero

**Input**
An order has the line "Widget B, quantity 2, unit price 3.00". The person changes Widget B's quantity to 0, saves the order, and reopens it.

**Output**
Widget B is on the order with quantity 0.

## Scope

### In scope
1. Storing an absent value when the quantity of an order line is cleared.
2. Storing zero when 0 is entered as the quantity of an order line.
3. Keeping both through saving and reopening the order.

### Out of scope
- Removing an order line.
- Validation of other quantity values (negative numbers, decimals, maximums).
- Bulk changes to several lines at once.
- Any change to work item 001 or its approved spec-v2, which already decides that clearing stores an absent value.

## Decisions

- **[Decided]** Clearing the quantity stores an absent value *(source: request: "Clearing the quantity stores an absent value.")*
- **[Decided]** Entering zero stores zero *(source: request: "Entering zero stores zero.")*
- **[Decided]** Both the absent value and the zero survive saving and reopening the order *(source: request: "Both must survive saving and reopening the order.")*

## Proposed defaults

- **[Proposed]** An absent quantity is displayed as an empty quantity field, and a zero quantity as "0". This keeps the two visibly different.
- **[Proposed]** Clearing is done by emptying the line's existing quantity field, and clearing never removes the line. This matches the approved spec-v2 of work item 001.
- **[Proposed]** A line with no quantity shows an empty line total and adds nothing to the order total; a line with quantity 0 shows a line total of 0.00. Without a quantity no amount can be computed, and a zero quantity has a real amount of 0.00.

## Acceptance criteria

1. **Cleared quantity survives.** Given a saved order with the line "Widget A, quantity 5", when the person clears Widget A's quantity, saves the order and reopens it, then Widget A shows no quantity value: neither 5 nor 0.
2. **Zero survives.** Given a saved order with the line "Widget B, quantity 2", when the person enters 0 as Widget B's quantity, saves the order and reopens it, then Widget B shows quantity 0.
3. **Absent and zero stay distinct.** Given an order with "Widget A, quantity 5" and "Widget B, quantity 2", when the person clears Widget A's quantity, enters 0 for Widget B, saves the order and reopens it, then Widget A shows no quantity value and Widget B shows 0.
4. **[Proposed] Display.** Given the reopened order from criterion 3, when the person looks at its lines, then Widget A's quantity field is empty and Widget B's quantity field shows "0".
5. **[Proposed] Totals.** Given an order with "Widget A, quantity 5, unit price 10.00", "Widget B, quantity 2, unit price 3.00" and "Widget C, quantity 2, unit price 4.00", when the person clears Widget A's quantity, enters 0 for Widget B, saves the order and reopens it, then Widget A's line total is empty, Widget B's line total is 0.00, and the order total is 8.00.

## Open questions

None.
