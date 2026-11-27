# 001 — Specification v1: Keep absent and zero quantities distinct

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

A person editing an order who sets, changes or clears its quantity, and who expects to see exactly what they entered when they reopen the order later.

## Example input and output

### Example 1: clearing the quantity

**Input**
An order with quantity 5. The user deletes the value so the quantity field is empty, saves the order, closes it and reopens it.

**Output**
The quantity field is empty. It doesn't show 0 and doesn't show 5.

### Example 2: entering zero

**Input**
An order with quantity 5. The user replaces it with 0, saves the order, closes it and reopens it.

**Output**
The quantity field shows 0.

### Example 3: totals for a cleared quantity (depends on open question 1)

**Input**
An order line with unit price 12.50 and quantity 5 (line total 62.50). The user clears the quantity and saves.

**Output**
- Under option (a): the line total shows 0.00 and the order total drops by 62.50.
- Under option (b), the proposed default: the line total is blank, and the line adds nothing to the order total.

## Scope

### In scope
1. Saving a cleared quantity as absent, and a quantity of zero as zero.
2. Showing both correctly when the saved order is reopened.

### Out of scope
- Other quantity validation (negative numbers, decimals, maximums).
- Whether an order with an absent quantity can be submitted, invoiced or otherwise finalized.
- Removing an order line when its quantity is cleared or set to zero.
- Changing orders saved before this change.
- Other places the quantity may appear (order lists, exports, reports, APIs).

## Decisions

- **[Decided]** Clearing the quantity stores an absent value. *(source: request: "Clearing the quantity stores an absent value.")*
- **[Decided]** Entering zero stores zero. *(source: request: "Entering zero stores zero.")*
- **[Decided]** Both the absent value and zero survive saving and reopening the order, which means an order with a cleared quantity can be saved. *(source: request: "Both must survive saving and reopening the order.")*

## Proposed defaults

- **[Proposed]** An absent quantity is shown as an empty quantity field, with no placeholder text such as "0" or "—". An empty field is what the user left, so it's what they expect to see.
- **[Proposed]** A quantity field containing only spaces counts as cleared and stores an absent value. Spaces aren't a quantity, and treating them as an error would block saving.
- **[Proposed]** Any entry equal to zero, such as "00", stores zero and is shown as 0 after reopening. It's still the user entering zero.
- **[Proposed]** If an order has more than one quantity (for example, one per line), each one follows these rules independently. The request names "the quantity" without limiting which one, and the repository doesn't show the order's structure.
- **[Proposed]** Orders saved before this change are left as they are. Past data can't tell which stored zeros were really cleared values.

## Acceptance criteria

1. **Cleared quantity persists as absent.** Given a saved order with quantity 5, when the user clears the quantity, saves, and reopens the order, then the quantity is shown as absent, not as 0 and not as 5.
2. **Zero persists as zero.** Given a saved order with quantity 5, when the user enters 0, saves, and reopens the order, then the quantity shows 0.
3. **Absent can become zero.** Given a saved order whose quantity is absent, when the user enters 0, saves, and reopens the order, then the quantity shows 0.
4. **Zero can become absent.** Given a saved order with quantity 0, when the user clears the quantity, saves, and reopens the order, then the quantity is shown as absent, not as 0.
5. **[Proposed] Absent is shown as an empty field.** Given a saved order whose quantity is absent, when the user reopens the order, then the quantity field is empty, with no "0" or other placeholder value.
6. **[Proposed] Spaces count as cleared.** Given a saved order with quantity 5, when the user replaces the quantity with only spaces, saves, and reopens the order, then the quantity field is empty.
7. **[Proposed] Other forms of zero.** Given a saved order with quantity 5, when the user enters "00", saves, and reopens the order, then the quantity shows 0.
8. **[Proposed] Totals for an absent quantity.** Given a saved order line with unit price 12.50 and quantity 5, when the user clears the quantity, saves, and reopens the order, then the line total is blank and the order total no longer includes the 62.50.

## Open questions

1. **Totals with an absent quantity.** When a line's quantity is absent, what do the line total and the order total show?
   - (a) Treat it as zero in totals: the line total shows 0.00 and contributes nothing. Absent and zero look different in the quantity field but identical in every total.
   - (b) Show no line total: the line total is blank, and the line contributes nothing to the order total. The difference between absent and zero stays visible on the line.
   - (c) Block totals: the order total is not shown (or shows a "quantity missing" notice) until every quantity is filled in. Totals can never silently ignore a line.
   [Proposed] (b), because it keeps "not given yet" visibly different from zero, which is the point of the request, without blocking the user from saving.
