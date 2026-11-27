# 001 — Idea

- **Type:** bug report
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Bug: when I reopen a saved order, the delivery date shows one day earlier than the date I entered.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository has a single commit, and its only tracked files are the `/spec` skill (`.claude/skills/spec/`). There's no README, no existing work items, and no application code, so nothing in the repository shows the order screen, how the delivery date is entered, or how it's stored. Nothing relevant.

**Reproduction.**

Reported steps: none given

Steps inferred from the request (not reported):
1. Create or edit an order and enter a delivery date.
2. Save the order.
3. Reopen the saved order.
4. The delivery date shown is one day earlier than the date entered.

Reproduction: not attempted

### User problem

The requester enters orders with a delivery date. After saving and reopening an order, the delivery date shown is one day earlier than the date they entered. They can't trust the delivery date on saved orders, which risks planning or delivering on the wrong day. Correcting the date by hand may not hold either, if each save shifts it again.

### Smallest demonstrable outcome

Enter a delivery date on an order, save it, reopen it, and see the same date that was entered.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Orders already saved with the bug: whether they're corrected, left as they are, or listed for the requester to decide.
