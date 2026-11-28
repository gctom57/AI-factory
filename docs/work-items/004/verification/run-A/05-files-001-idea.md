# 001 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester (repository owner)

## Original request

> As a requester, I want to turn a product idea or bug report into a specification I can review, correct, and approve before implementation.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** The repository is new (initialized 2026-11-27). It has no code, no existing work items and no remote. This is the factory's first work item, so it has no earlier conventions to follow.

**Reproduction.** Not applicable, because this is a product idea, not a bug report.

### User problem

When an idea or bug report goes straight to implementation, the business rules it leaves open get guessed silently. The requester only finds out when the result behaves differently than expected, often late (for example, after a save and reload). There's no artifact the requester can review before code is written, and no record of which rules the requester decided versus which the implementer assumed. Corrections also get lost between sessions.

### Smallest demonstrable outcome

The requester runs one repository command with a one-sentence request in this repository and gets a work-item folder containing:

1. the original request, preserved verbatim
2. a specification draft with observable acceptance criteria, which separates the requester's decisions from proposed defaults and lists open questions only where the answer would change the product

The requester can then request changes, which produces a new revision while the earlier one stays unchanged. The requester can also approve one specific revision.

This is demonstrated with the two order-line requests in the handoff's acceptance exercise. They become the smoke tests.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. **Delivery form.** Should this be a Claude Code project command `/spec`, or a written procedure with no command?
2. **Interaction model.** Should the first draft be written straight away with the open questions listed in it, or should the command ask the questions before writing?
3. **Where approval and status live.** Should there be a separate `status.md` per work item, or front matter in an existing file?
4. **Bug reports.** Should `/spec` attempt reproduction in the first release, or only record the reproduction steps?
5. **What identifies an approved revision.** File name only, a content hash, or a Git commit?
