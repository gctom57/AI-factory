# 001 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Let me clear the quantity on an order line.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository root holds only `.claude/skills/spec/` (the /spec workflow itself). There is no README, no application code, no existing order or order-line model, and no earlier work items. Nothing relevant was found, so this spec doesn't assume any current behavior for order lines. Type is `product idea` because the request asks for a new capability ("Let me…") and reports no failure.

**Reproduction.** not applicable

### User problem

Someone editing an order can't clear the quantity on an order line today. Once a line has a quantity, they can only replace it with another number (or, possibly, remove the whole line), even when the right answer is "no quantity yet". That forces them to enter a placeholder value or lose the line.

### Smallest demonstrable outcome

On an editable order with a line showing quantity 5, the user clears the quantity, saves, reopens the order, and the line is still there with no quantity shown.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Meaning of "clear": open question 1, whether a cleared quantity is stored as no value, as zero, or removes the line.
2. Saving with a cleared quantity: open question 2, whether an order can be saved while one of its lines has no quantity.
