# 001 — Specification v1: Absent versus zero order quantity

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

A person editing an order who needs to record either that no quantity has been given yet (by clearing the field) or that the quantity is genuinely zero, and who expects to see the same thing when they reopen the order later.

## Example input and output

### Example 1: Clearing the quantity

**Input**
An order with quantity 5. The user clears the quantity field, saves the order, closes it and reopens it.

**Output**
The quantity is absent: the field shows no value [Proposed: an empty field]. It does not show 0 or 5.

### Example 2: Entering zero

**Input**
An order with quantity 5. The user replaces it with 0, saves the order, closes it and reopens it.

**Output**
The quantity shows 0. It is not shown as absent.

### Example 3: Switching between the two

**Input**
The order from Example 1 (quantity absent). The user enters 0, saves and reopens. Then the user clears the quantity, saves and reopens again.

**Output**
After the first save and reopen, the quantity shows 0. After the second, it is absent again.

### Example 4: Totals when the quantity is absent (depends on open question 1)

**Input**
An order with quantity absent, unit price 12.50, and a displayed total, if the order shows one.

**Output**
- Option (a), proposed: the total treats the absent quantity as contributing nothing (total 0.00), while the quantity field itself stays absent.
- Option (b): the total is shown as absent too.
- Option (c): the order can't be saved while a value computed from the quantity is shown.

## Scope

### In scope
1. Clearing the order's quantity stores an absent value.
2. Entering 0 as the order's quantity stores zero.
3. Both values survive saving and reopening the order, and stay distinguishable from each other.

### Out of scope
- Removing the order line or the order when the quantity is cleared.
- Validation of other entries, such as negative, decimal or non-numeric quantities.
- The initial quantity of a newly created order.
- Changing quantities already stored in existing orders.
- Reports, exports or integrations that read the quantity.

## Decisions

- **[Decided]** Clearing the quantity stores an absent value. *(source: request: "Clearing the quantity stores an absent value.")*
- **[Decided]** Entering zero stores zero. *(source: request: "Entering zero stores zero.")*
- **[Decided]** Both the absent value and zero survive saving and reopening the order. *(source: request: "Both must survive saving and reopening the order.")* This means an order with a cleared quantity can be saved.

## Proposed defaults

- **[Proposed]** After reopening, an absent quantity is shown as an empty quantity field, the same way it looked right after it was cleared. This is the display that matches the user's own action of clearing the field.
- **[Proposed]** The rule applies wherever the order's quantity is edited; if orders have several lines, it applies to each line's quantity. The repository has no order code to say otherwise.

## Acceptance criteria

1. **Cleared quantity survives.** Given an order with quantity 5, when the user clears the quantity, saves the order, and reopens it, then the quantity does not show 0 or 5, and it is displayed differently from a quantity saved as 0.
2. **Zero survives.** Given an order with quantity 5, when the user enters 0, saves the order, and reopens it, then the quantity shows 0.
3. **Absent to zero.** Given an order whose quantity was cleared and saved, when the user enters 0, saves, and reopens the order, then the quantity shows 0.
4. **Zero to absent.** Given an order whose quantity was saved as 0, when the user clears the quantity, saves, and reopens the order, then the quantity does not show 0, and it is displayed differently from a quantity saved as 0.
5. **[Proposed] Absent is shown as empty.** Given an order whose quantity was cleared, saved and reopened, when the user looks at the quantity field, then the field is empty.
6. **[Proposed] Totals with an absent quantity.** Given an order with quantity absent and unit price 12.50 that displays a total, when the order is saved and reopened, then the total shows 0.00 and the quantity field stays absent.

## Open questions

1. **Calculations from an absent quantity.** If the order shows totals or other values computed from the quantity, what should they show while the quantity is absent?
   - (a) Treat the absent quantity as contributing nothing: totals show the same number they would for 0, but the quantity field itself stays absent.
   - (b) Show the computed values as absent too: the total is blank until a quantity is entered.
   - (c) Block saving while a computed value depends on an absent quantity: this conflicts with saving a cleared quantity unless the order shows no such values.
   [Proposed] (a), because it keeps totals computable while preserving the distinction the request asks for in the quantity itself.
