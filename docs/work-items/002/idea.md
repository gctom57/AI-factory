# 002 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> As a requester, I want feedback from code review, verification and product review to be recorded on the work item, linked to the exact commit or revision it refers to, so that nothing said at a gate is lost and a later session can trace it.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.**
- `CLAUDE-FACTORY-HANDOFF.md`. Its section "How the feedback loop should work" names this as the feature to build after `/spec`: preserve review comments, verification results and product feedback, "use Git revisions and work-item links where possible", record the model identifier and workflow revision, and label unavailable evidence as unknown. Stages 6 to 8 of its table say requested changes at code review and verification return to implementation, and a product-review defect goes back to implementation.
- `docs/work-items/001/spec-v2.md`. Its *Out of scope* lists "Richer capture of review feedback (comment threads, later implementation questions, verification results)" as the planned next feature.
- `docs/work-items/001/status.md`, the only work item that has been through gates 6 to 8. Gate feedback was recorded by hand as summary bullets at the top of `status.md` (for example "commit `19587e8` approved by the requester … Requester's words (verbatim): `approved`"), plus history lines. Those bullets were rewritten in place as the item moved on, and there is no fixed place or format per gate. Approvals at these gates were free words (`approved`, `approve`, `Accept`), unlike spec approval, which uses the fixed command `/spec NNN approve vK`. Verification reports are kept as files (`verification/report.md`, `verification/round-2/report.md`) and name the commit they checked; product-review evidence is in `product-review/README.md`.
- `.claude/skills/spec/`: spec-review feedback is already recorded verbatim in `review-vK.md`, linked to a revision by file name, and approvals by `git hash-object`.

**Reproduction.** not applicable

### User problem

The requester gives feedback at three gates after the spec: code review, verification and product review. Today that feedback lives in the conversation and in whatever summary Claude writes into `status.md`, which is edited in place. A later session can't reliably tell what the requester actually said, whether anything was dropped or paraphrased, or which commit a given remark was about once the branch has moved on. That makes it hard to resume work and to investigate later where a failure could have been caught.

### Smallest demonstrable outcome

On one work item, the requester gives feedback at code review on one commit, then on a second commit, then at verification and product review. Afterwards, a fresh session that reads only the work-item folder can list each piece of feedback with the requester's words, the gate, the date and the full commit hash, and `git show` on each hash shows the commit it was about.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. **How feedback gets recorded:** a command the requester runs, automatic capture from the conversation, or both.
2. **Which commit a record links to:** given explicitly every time, or filled in from the work item or the checkout.
3. **Verification feedback:** the requester's words only, those plus a link to the verifier's report, or the report itself.
4. **Gate decisions:** whether a record also carries the gate outcome (approved or changes requested) and moves the work item's stage.
