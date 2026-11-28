# 005 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-28
- **Submitted by:** requester

## Original request

> In /gate, feedback that only accepts the change but isn't exactly "approve" is recorded as changes requested: "good enough for now" (003 verification of 9e5fa9a) and "approved" (004 verification of 4c4d6b9) each cost an extra round and left a wrong round 1 on record. When feedback only expresses approval and asks for no change, record nothing and reply with the exact approve command, as /spec already does.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Type, in one line.** Product idea rather than bug report: `/gate` does what work item 002 decided ("anything else records `changes requested`"), and this request changes that rule.

**Context checked.**
- **`.claude/skills/gate/SKILL.md`** (workflow revision `b1b5c98`). Section 4 sets the outcome: feedback that equals `approve`, ignoring case, is `approved`; "anything else, including `approve` with any other words or punctuation, is `changes requested`". The usage text repeats this. There is no approval-only check.
- **`.claude/skills/spec/SKILL.md`**, section 3, step 2. The rule the request points to: feedback that "only expresses approval or satisfaction ("looks good", "approved", "ok", "lgtm") and asks for no change" creates no revision, records nothing, and gets the reply `/spec NNN approve vK`.
- **The two cited records.**
  - `docs/work-items/003/feedback/verification-9e5fa9a.md`: round 1 `good enough for now`, outcome `changes requested`; round 2 `approve`, outcome `approved`.
  - `docs/work-items/004/feedback/verification-4c4d6b9.md`: round 1 `approved`, outcome `changes requested`; round 2 `approve`, outcome `approved`.
  - In both, round 1 also moved `status.md` to `5. Implementation` with next actor Claude, and added an evidence row and a history line; round 2 moved it on.
- **Work item 002** (`docs/work-items/002/spec-v3.md`), which specified `/gate`. Its decisions: exactly `approve` records `approved`, anything else `changes requested` (review-v1, Q4); capitalization doesn't matter, and `approve, but rename the folder` is still `changes requested` (review-v2). Acceptance criteria 10 and 16 test this.
- **`tests/smoke/gate/README.md`**: smoke test 1 checks `approve, but rename the folder` → `changes requested` and `APPROVE` → `approved`. Nothing covers approval-only wording.

**Reproduction.** not applicable

### User problem

The requester uses `/gate` to record their decision at code review, verification and product review. When they accept a change in their own words ("approved", "good enough for now") instead of the single word `approve`, `/gate` records `changes requested`. It sends the work item back to implementation, and the requester has to run `/gate` again with `approve`. This happened at 003's and 004's verification gates. Each time it cost an extra round, and left a round 1 on record that says the opposite of what the requester meant.

### Smallest demonstrable outcome

`/gate 004 verification 4c4d6b9 approved`, run on a copy of the work item, leaves every file unchanged and replies with `/gate 004 verification 4c4d6b9 approve`. Running that command then records the approval.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Approval plus a remark: what happens when feedback accepts the change and mentions a problem, but asks for no change.
2. Existing records: whether the wrong round 1 records in 003 and 004 get a note.
