# 001 — Specification v1: Delivery date shown one day early on a reopened order

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 31fda9c

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

The person who enters orders (the requester). They set a delivery date on an order, save it, and later reopen the order expecting to see the date they entered.

## Example input and output

Dates are written out in full here. The app keeps whatever display format it uses today.

### Example 1: new order, saved and reopened

**Input**
Create an order, enter delivery date 15 December 2026, save, close the order, then reopen it.

**Output**
Today: the delivery date shows 14 December 2026.
After the fix: the delivery date shows 15 December 2026.

### Example 2: reopened, saved again without changes, reopened

**Input**
Reopen the order from Example 1, save it without changing anything, close it, and reopen it again.

**Output**
After the fix: the delivery date still shows 15 December 2026, not 14 or 13 December.

### Example 3: date at a year boundary

**Input**
Enter delivery date 1 January 2027 on an order, save, and reopen.

**Output**
After the fix: the delivery date shows 1 January 2027, not 31 December 2026.

### Example 4: order saved before the fix (depends on open question 1)

**Input**
An order was saved before the fix with delivery date 3 December 2026 entered. Today it reopens showing 2 December 2026. The fix is released, and the order is reopened.

**Output**
- If the investigation finds the date was stored correctly and only shown wrongly: it shows 3 December 2026, whatever the answer to open question 1.
- If the date was stored one day early when it was saved:
  - (a) fix going forward only: it still shows 2 December 2026 until someone edits it.
  - (b) correct automatically: it shows 3 December 2026.
  - (c) list for the requester (proposed): it still shows 2 December 2026, and the order appears on the list the requester receives.

## Scope

### In scope
1. The delivery date shown when a saved order is reopened matches the date entered.
2. [Proposed] Other places in the app that show the same order's delivery date (for example an order list) show the same date.
3. Handling of orders already saved with the bug, as decided in open question 1.

### Out of scope
- Other date fields on the order (for example the order date). If the investigation finds they share the cause, that's reported to the requester, not fixed silently.
- Changing the date display format or the way the date is picked.
- Adding a delivery time or time zone setting to orders.

## Decisions

- **[Decided]** When a saved order is reopened, the delivery date shown is the date that was entered, not one day earlier. *(source: request: "when I reopen a saved order, the delivery date shows one day earlier than the date I entered")*

## Proposed defaults

- **[Proposed]** The delivery date is a calendar date with no time of day. Everyone who opens the order sees the same date that was entered, whatever their device's time zone. A delivery date names a day, and a one-day shift is the typical sign of a date being handled as a moment in time.
- **[Proposed]** Saving an order again without changing the delivery date leaves it unchanged. Otherwise each save could move it another day earlier.
- **[Proposed]** Other screens that show the same order's delivery date are checked and show the entered date too. They likely read the same stored value, and showing two different dates for one order would be confusing.

## Acceptance criteria

1. **Date survives save and reopen.** Given a new order, when the user enters delivery date 15 December 2026, saves, closes and reopens the order, then the delivery date shows 15 December 2026.
2. **[Proposed] Re-saving doesn't shift the date.** Given the order from criterion 1, when the user reopens it, saves without changes, closes and reopens it again, then the delivery date still shows 15 December 2026.
3. **[Proposed] Time zones and boundaries.** Given the device's time zone set to UTC−5 (for example New York), and separately to UTC+10 (for example Sydney), when the user enters delivery date 15 December 2026 on one order and 1 January 2027 on another, saves and reopens each, then they show 15 December 2026 and 1 January 2027.
4. **[Proposed] Other displays agree.** Given the order from criterion 1 saved, when the user views it anywhere else in the app that shows its delivery date (for example an order list), then that place shows 15 December 2026.
5. **[Proposed] Orders saved before the fix.** Given orders saved before the fix, and the investigation finds their delivery dates were stored one day early, when the fix is delivered, then the requester receives a list of those orders with the delivery date each currently shows, and reopening any of them shows the same date as before the fix until the requester decides on a correction.

## Open questions

1. **Orders already saved with the bug.** If the wrong date was stored when the order was saved (not just shown wrongly when reopened), fixing the bug won't correct orders that are already saved. What should happen to them? (If the investigation finds only the display was wrong, this question is moot: every order shows its entered date after the fix.)
   - (a) Fix going forward only: orders saved before the fix keep showing the earlier date until someone edits each one by hand.
   - (b) Correct them automatically by moving each stored delivery date one day later: old orders show the entered date, but any order someone already corrected by hand ends up one day too late.
   - (c) Fix going forward and give the requester a list of orders saved before the fix, so they decide which to correct: nothing changes without the requester's decision, but correcting them is a separate step.
   [Proposed] (c), because (b) can't tell hand-corrected orders apart from affected ones, and (a) leaves wrong dates in place without anyone being told.
