# 002 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** Looked for a README, existing work items under `docs/work-items/`, and code for orders or order lines. There is no README and no application code. One earlier work item is relevant: [001](../001/status.md) ("Clear the quantity on an order line"), whose approved spec-v2 already decides that clearing stores an absent value and that removing the line stays a separate action. This request agrees with that and adds the rules for zero and for persistence. Work item 001 is not changed by this one.

**Reproduction.** not applicable

### User problem

A person editing an order needs "no quantity" and "quantity 0" to be different, lasting states on an order line. If clearing a quantity turned into 0, or a 0 turned into an empty quantity, or either one were lost when the order is saved and reopened, the order would no longer say what they entered.

### Smallest demonstrable outcome

On one order, a line whose quantity was cleared and a line whose quantity was set to 0 are saved; after reopening the order, the first line shows no quantity and the second shows 0.

### Decisions that affect this outcome

None.
