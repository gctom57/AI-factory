# 001 — Idea

- **Type:** product idea (the request asks for a new ability, "let me…", and doesn't describe something that currently misbehaves)
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> Let me clear the quantity on an order line.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository root contains only the `/spec` skill files (`.claude/skills/spec/`). There is no README, no existing work item (`docs/work-items/` didn't exist), and no application code. So how orders, order lines and quantities currently work in this product is unknown; nothing relevant was found.

**Reproduction.** not applicable

### User problem

The request implies that people who edit orders can't clear the quantity on an order line today: once a line has a quantity, they have no way to empty it. The request doesn't say which users are affected, why they need to clear it, or what they do instead today (unknown; there's no code to check).

### Smallest demonstrable outcome

On an existing order line with quantity 5, the requester clears the quantity, saves, reopens the order, and sees the line in the cleared state (whatever "cleared" is decided to mean).

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. What "clear" means: store no quantity, store 0, or remove the line.
2. How a line with no quantity affects order totals and whether the order can still be submitted (only matters if a cleared line has no quantity).
