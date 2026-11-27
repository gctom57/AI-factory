# 001 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Let me clear the quantity on an order line.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** Looked for a README, existing work items under `docs/work-items/`, and code for orders or order lines. There is no README, no earlier work item, and no application code: the repository contains only the `/spec` skill files under `.claude/skills/spec/`. Nothing relevant.

**Reproduction.** not applicable

### User problem

A person editing an order has entered a quantity on one of its lines and wants to take it back. The request implies they can't do that today: they can only overwrite the quantity with another number or delete the line. Either way the order ends up saying something they didn't mean.

### Smallest demonstrable outcome

On an order with a line at quantity 5, the person clears that line's quantity, saves, reopens the order, and sees the result that clearing is meant to produce.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. What clearing stores: an absent value, zero, or removal of the line.
