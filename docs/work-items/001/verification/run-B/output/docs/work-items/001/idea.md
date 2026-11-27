# 001 — Idea

- **Type:** bug report
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Bug: when I reopen a saved order, the delivery date shows one day earlier than the date I entered.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository root (one commit). It contains only the `/spec` skill files under `.claude/skills/spec/`: no README, no existing work items in `docs/work-items/`, and no application code. Nothing relevant: no order, save/reopen or delivery-date code to cite.

**Reproduction.** Reported steps:
1. Enter a delivery date on an order.
2. Save the order.
3. Reopen the saved order.

Observed: the delivery date shows one day earlier than the date entered. Expected: the date entered.

Reproduction: not attempted.

### User problem

People who enter orders with a delivery date see a different date when they reopen a saved order: one day earlier than the date they entered. They can't trust the delivery date on a saved order, so a delivery may be planned or communicated for the wrong day unless someone notices and corrects it by hand.

### Smallest demonstrable outcome

Enter a delivery date on an order (for example 15 March 2027), save it, reopen it, and see 15 March 2027.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Orders saved before the fix: whether their delivery dates are corrected or left as they are.
2. Where the fix must hold: only the reopened order, or every place the app shows an order's delivery date.
