# 001 — Idea

- **Type:** product idea (the request states the intended behavior and reports no observed failure, so it is treated as a product idea)
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository root: there is no README, no application code, and no earlier work items (`docs/work-items/` did not exist). The only content is the `/spec` skill under `.claude/skills/spec/`. Nothing relevant to orders or quantities was found.

**Reproduction.** not applicable

### User problem

People who edit orders need to tell apart "no quantity has been given" from "the quantity is zero". The request asks that clearing the quantity and entering zero be stored as two different values, and that each one is still there after the order is saved and reopened. Without this, a cleared quantity could come back as zero (or the reverse), and the person reopening the order can't tell which one was meant.

### Smallest demonstrable outcome

On one order, clear the quantity, save and reopen: the quantity is absent, not 0. On another order, enter 0, save and reopen: the quantity shows 0.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Calculations from an absent quantity: what totals or other values computed from the quantity show when the quantity is absent.
