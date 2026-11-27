# 001 — Specification v1: Delivery date shows one day earlier after reopening a saved order

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v1 (draft, not approved)
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 9223f95

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

A person who enters orders with a delivery date and later reopens a saved order to check or work with it. They need the delivery date they see to be the date they entered.

## Example input and output

### Example 1: Ordinary date

**Input**
On a new order, enter delivery date 15 March 2027. Save the order. Reopen it.

**Output**
Today: the delivery date shows 14 March 2027.
After the fix: the delivery date shows 15 March 2027.

### Example 2: Date at a month and year boundary

**Input**
On a new order, enter delivery date 1 January 2027. Save the order. Reopen it.

**Output**
Today: the delivery date shows 31 December 2026.
After the fix: the delivery date shows 1 January 2027.

### Example 3: Order saved before the fix (depends on open question 1)

**Input**
An order was saved before the fix with delivery date 20 February 2027 entered; today it reopens showing 19 February 2027. After the fix is released, reopen it.

**Output**
- Under option (a): it shows 20 February 2027.
- Under option (b): it shows 19 February 2027 until someone corrects it by hand.

## Scope

### In scope
1. The delivery date of an order shows the date that was entered after the order is saved and reopened.
2. What happens to orders saved before the fix (open question 1).
3. Other places that show an order's delivery date (open question 2).

### Out of scope
- Other date fields on an order (for example an order date), unless the requester reports them.
- Changing the date format, the date picker, or how the delivery date is entered.
- Adding a time of day to the delivery date.
- Time zone settings or preferences for users.

## Decisions

- **[Decided]** When a saved order is reopened, its delivery date shows the date that was entered, not one day earlier. *(source: request: "when I reopen a saved order, the delivery date shows one day earlier than the date I entered")*

## Proposed defaults

- **[Proposed]** The delivery date is a calendar date with no time of day: it shows the same day for every user, whatever the time zone of the person who saved it or the person viewing it. A delivery date names a day, and a shift of one day is a typical symptom of treating it as a moment in time.
- **[Proposed]** Reopening an order and saving it again without changing the delivery date keeps the same date; it never drifts by a day per save. Otherwise the bug would come back on every edit.

## Acceptance criteria

1. **Date kept after reopening.** Given a new order with delivery date 15 March 2027 entered, when the order is saved and then reopened, then the delivery date shows 15 March 2027.
2. **Month and year boundary.** Given a new order with delivery date 1 January 2027 entered, when the order is saved and then reopened, then the delivery date shows 1 January 2027, not 31 December 2026.
3. **[Proposed] No drift on re-save.** Given a saved order with delivery date 15 March 2027, when it is reopened, saved again without changing anything, and reopened a second time, then the delivery date shows 15 March 2027.
4. **[Proposed] Same date in every time zone.** Given an order saved with delivery date 15 March 2027 by a user whose device time zone is UTC+10:00, when a user whose device time zone is UTC−05:00 reopens it, then the delivery date shows 15 March 2027.
5. **[Proposed] Orders saved before the fix.** Given an order saved before the fix with delivery date 20 February 2027 entered, which reopened showing 19 February 2027, when it is reopened after the fix, then the delivery date shows 20 February 2027.
6. **[Proposed] Other places.** Given an order saved with delivery date 15 March 2027, when its delivery date is viewed anywhere else the app shows it (for example an order list or an order confirmation), then it shows 15 March 2027.

## Open questions

1. **Orders saved before the fix.** Orders already saved may show (or hold) a delivery date one day earlier than was entered. What should happen to them?
   - (a) Correct them, so each shows the date originally entered: existing orders become right without manual work. Any order whose date someone already moved by hand to compensate would then show one day later than intended.
   - (b) Leave them as they are: only orders saved after the fix are right. Existing orders keep showing the earlier date until someone corrects each one by hand.
   [Proposed] (a), because the orders people reopen are mostly ones already saved, and leaving them wrong keeps the reported problem in front of them.
2. **Where the fix must hold.** The request names reopening a saved order. Must the delivery date also be right everywhere else the app shows it?
   - (a) Only on the reopened order: other screens, lists or documents may still show the earlier date.
   - (b) Everywhere the app shows an order's delivery date: the same date appears on every screen and document.
   [Proposed] (b), because a date that is right on one screen and wrong on another still lets a delivery go out on the wrong day.
