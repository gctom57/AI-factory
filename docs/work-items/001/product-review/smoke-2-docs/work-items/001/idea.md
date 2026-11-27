# 001 — Idea

- **Type:** product idea (the request states the required behavior and doesn't describe a current failure)
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository root: no README, no source code and no existing work items (`docs/work-items/` didn't exist). The only content is the `/spec` skill under `.claude/`. Nothing relevant, so the order screen, its quantity field and its storage are unknown.

**Reproduction.** not applicable

### User problem

People who edit orders need to tell apart "no quantity given yet" and "quantity is zero". If both are stored the same way, reopening a saved order shows a value the person didn't enter (a zero they never typed, or a blank where they typed zero), and anyone reading the order can't tell which was meant.

### Smallest demonstrable outcome

On one order, clear the quantity, save, reopen and see it still empty; then enter 0, save, reopen and see 0.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Totals with an absent quantity: whether a line with no quantity counts as zero in totals, or shows no total ([open question 1](spec-v1.md#open-questions)).
