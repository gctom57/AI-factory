# 001 — Specification v2: Clear the quantity on an order line

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v2 (draft, not approved). Supersedes [spec-v1.md](spec-v1.md) after [review-v1.md](review-v1.md).
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** unknown

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v1

1. Open question 1 is answered: clearing stores an absent value. It moved to *Decisions* and left *Open questions*. Reason: review-v1, "Clearing stores an absent value."
2. New decision: removing the line stays a separate action, so clearing never removes the line. *Out of scope* now says so directly. Reason: review-v1, "Removing the line stays a separate action."
3. Example 1 now shows only the decided outcome; the outputs for options (b) and (c) are removed. Reason: review-v1 answered open question 1.
4. Acceptance criterion 2 is no longer `[Proposed]`: the line staying and its quantity being absent after saving and reopening now follow from the decisions. It checks that the quantity shows neither 5 nor 0, and leaves how an absent quantity is displayed to a proposed default. Reason: review-v1 answered open question 1.
5. New proposed default: an absent quantity is displayed as an empty quantity field. This was part of criterion 2 in v1, and remains a display choice the requester hasn't made. Reason: correction, needed once criterion 2 stopped being `[Proposed]`.

## Intended user

A person editing an order who has entered a quantity on a line and wants to take that quantity back.

## Example input and output

### Example 1: Clear the quantity of one line

**Input**
An order has two lines: "Widget A, quantity 5, unit price 10.00" and "Widget B, quantity 2, unit price 3.00". The person clears the quantity of Widget A, saves the order, and reopens it.

**Output**
Widget A is still on the order and its quantity field is empty. Widget A's line total is empty. Widget B still shows quantity 2. Order total 6.00.

## Scope

### In scope
1. Clearing the quantity of an existing order line.
2. What a cleared quantity looks like after saving and reopening the order.

### Out of scope
- Removing an order line. It stays a separate action, and clearing never removes a line.
- Bulk clearing of several lines at once.
- Changing which orders can be edited.

## Decisions

- **[Decided]** The person editing an order can clear the quantity on an order line *(source: request: "Let me clear the quantity on an order line.")*
- **[Decided]** Clearing stores an absent value *(source: review-v1: "Clearing stores an absent value.")*
- **[Decided]** Removing the line stays a separate action; clearing the quantity doesn't remove the line *(source: review-v1: "Removing the line stays a separate action.")*

## Proposed defaults

- **[Proposed]** Clearing is done by emptying the line's existing quantity field; there is no separate "clear" button. It's the smallest change that delivers the request.
- **[Proposed]** An absent quantity is displayed as an empty quantity field. It's the plainest way to show that no quantity is stored.
- **[Proposed]** If a line has no quantity, its line total is shown empty and it adds nothing to the order total. Without a quantity no amount can be computed, and showing 0.00 would look like a real zero.
- **[Proposed]** Clearing is available wherever the quantity can be edited today. The request doesn't ask to change which orders are editable.

## Acceptance criteria

1. **Clearing is possible.** Given an order with the line "Widget A, quantity 5", when the person clears that line's quantity and saves the order, then after reopening the order it no longer shows quantity 5 for Widget A.
2. **Cleared quantity stays absent.** Given an order with the line "Widget A, quantity 5", when the person clears that line's quantity, saves the order and reopens it, then Widget A is still on the order and its quantity shows no value: neither 5 nor 0.
3. **[Proposed] Absent quantity display.** Given the order from criterion 2 after saving and reopening, when the person looks at Widget A's line, then its quantity field is empty.
4. **[Proposed] Totals with a cleared quantity.** Given an order with "Widget A, quantity 5, unit price 10.00" and "Widget B, quantity 2, unit price 3.00", when the person clears Widget A's quantity, saves the order and reopens it, then Widget A's line total is empty, Widget B still shows quantity 2, and the order total is 6.00.

## Open questions

None.
