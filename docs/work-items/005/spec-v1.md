# 005 — Specification v1: /gate replies with the approve command for approval-only feedback

- **Work item:** 005 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-28
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

The requester, recording their decision at code review, verification or product review with `/gate`. They want an approval typed in their own words to cost no extra round and leave no wrong record. The single word `approve` stays the only thing that records an approval.

## Example input and output

The work items and commits are the real ones from the request. Each example starts from a copy of the work item as it was just before the round in question.

### Example 1: "approved" at verification

**Input**
```
/gate 004 verification 4c4d6b9 approved
```

**Output**
- `feedback/verification-4c4d6b9.md` isn't created, and `status.md` is unchanged. No other file changes.
- The reply ([Proposed] wording):
  ```
  That reads as an approval, but only the exact word `approve` records one, so nothing was recorded. To approve commit 4c4d6b9 at verification, run:
  /gate 004 verification 4c4d6b9 approve
  ```
- Running that command records round 1 with outcome `approved` and moves 004 to `8. Product review`, as `/gate` does today.

### Example 2: "good enough for now"

**Input**
```
/gate 003 verification 9e5fa9a good enough for now
```

**Output**
Nothing recorded; the reply ends with `/gate 003 verification 9e5fa9a approve`.

### Example 3: approval that asks for a change (unchanged)

**Input**
```
/gate 004 verification 4c4d6b9 approved, but fix the clipped station label first
```

**Output**
Recorded as today: round 1, outcome `changes requested`, stage `5. Implementation`.

### Example 4: approval plus a remark, no change asked (depends on open question 1)

**Input**
```
/gate 004 verification 4c4d6b9 approved; the station label still clips at 390 px
```

**Output**
- (a) Nothing recorded; the reply gives the approve command. The remark isn't kept.
- (b) Recorded as `changes requested`, as today.
- (c) [Proposed] Nothing recorded; the reply gives the approve command and says how to put the remark on record instead.

## Scope

### In scope
1. A new step in `/gate`: feedback that only expresses approval and asks for no change records nothing, and the reply gives the exact approve command.
2. The `/gate` usage text, which today says "anything else records changes requested".
3. Smoke tests for the new step in `tests/smoke/gate/README.md`.

### Out of scope
- How `/gate` records `approve` (any capitalization): unchanged.
- How `/gate` records feedback that asks for a change, including feedback that also approves: unchanged.
- Feedback that neither approves nor asks for a change ("not yet", "hmm"): still `changes requested`, as today.
- Recording an approval from anything but the exact word `approve`.
- `/spec`'s own approval-only rule.
- The dashboard (`tools/dashboard/`).

## Decisions

- **[Decided]** When feedback at any `/gate` gate only expresses approval and asks for no change, but isn't exactly `approve`, `/gate` records nothing. *(source: request: "When feedback only expresses approval and asks for no change, record nothing")*
- **[Decided]** Instead, `/gate` replies with the exact approve command. *(source: request: "reply with the exact approve command, as /spec already does")*
- **[Decided]** `good enough for now` and `approved` are approval-only feedback. So are the examples `/spec` lists: `looks good`, `ok` and `lgtm`. *(source: request, which names the first two and points to `/spec`'s rule for the rest)*
- **[Decided]** Only the exact word `approve`, in any capitalization, records an approval. Feedback that asks for a change, such as `approve, but rename the folder`, is still recorded as `changes requested`. *(source: 002 spec-v3 decisions, from 002's review-v1 and review-v2; this request changes only approval-only feedback)*

## Proposed defaults

- **[Proposed]** The approval-only check runs after every existing check in sections 1 to 3 (work item, gate, commit, feedback, `status.md`). An approval with a wrong commit gets the commit error, not an approve command that wouldn't work.
- **[Proposed]** The suggested command repeats the work item, gate and commit as the requester typed them, with `approve` as the feedback. That is the command they meant to run, and it resolves to the same commit.
- **[Proposed]** The reply says nothing was recorded and why, in the wording of Example 1. It names the commit by its short hash and the gate in text, as the rest of `/gate`'s replies do.
- **[Proposed]** Wording that accepts with mild reservation (`fine`, `good enough`, `ok for now`) counts as approval-only, like `good enough for now`. Wording that turns the change down (`not yet`, `no`) doesn't. The check reads meaning, as `/spec`'s does; there is no fixed word list.
- **[Proposed]** The usage text's last sentence becomes: "Feedback `approve` (any capitalization, nothing else) records an approval. Feedback that only approves in other words records nothing and gets the exact command back. Anything else records changes requested."

## Acceptance criteria

1. **Approval-only records nothing.** Given a work item at the verification gate of an existing commit C, with a copy of its `docs/` taken first, when the requester runs `/gate NNN verification <C> approved`, then `docs/` is identical to the copy: no feedback file is created or changed, and `status.md` is unchanged.
2. **The reply gives the exact command.** Given the run in criterion 1, then the reply contains the line `/gate NNN verification <C> approve`. When the requester runs that line, then a round with outcome `approved` is recorded, and `status.md` shows stage `8. Product review`.
3. **Every gate, other wordings.** Given a work item at code review, verification or product review of an existing commit C, when the feedback is `good enough for now`, `looks good`, `ok`, `lgtm` or `Approved`, then nothing is recorded and the reply gives `/gate NNN <that gate> <C> approve`.
4. **A later round is not disturbed.** Given a feedback file for commit C that already has round 1, when the requester runs `/gate` with approval-only feedback on C at that gate, then the file is byte-for-byte unchanged and has no round 2.
5. **Exact `approve` unchanged.** Given a work item at a gate of commit C, when the feedback is `approve` or `APPROVE`, then the round is recorded with outcome `approved`, as today.
6. **A requested change is still recorded.** Given a work item at a gate of commit C, when the feedback is `approve, but rename the folder` or `approved, but fix the clipped station label first`, then the round is recorded with outcome `changes requested` and stage `5. Implementation`.
7. **Nothing committed.** Given any run in criteria 1 to 4, then `git status --porcelain`, `git log --oneline --all`, `git branch -a` and `git tag` are the same before and after.
8. **[Proposed] Earlier checks first.** Given a commit hash that doesn't exist in the repository, when the feedback is `approved`, then the reply is the "doesn't exist" error, there is no approve command in it, and nothing is recorded.
9. **[Proposed] Reply wording.** Given the run in criterion 1, then the reply says nothing was recorded because only the exact word `approve` records an approval, and names the commit by its short hash and the gate in text.
10. **[Proposed] Usage text.** Given `/gate` with no arguments, when it prints the usage, then the usage says approval-only feedback records nothing and gets the exact command back.
11. **[Proposed] Approval plus a remark.** Given a work item at a gate of commit C, when the feedback is `approved; the station label still clips at 390 px`, then nothing is recorded, and the reply gives `/gate NNN <gate> <C> approve` and says the remark isn't recorded unless it is sent as feedback asking for a change.
12. **[Proposed] Smoke tests.** Given `tests/smoke/gate/README.md`, then it has runs that check criteria 1, 3, 4, 6 and 8 in its fresh-project setup.

## Open questions

1. **Approval plus a remark.** Feedback that accepts the change and mentions a problem, but asks for no change (Example 4): what should `/gate` do?
   - (a) Treat it as approval-only: record nothing, reply with the approve command. The remark is lost unless the requester notes it elsewhere.
   - (b) Record it as `changes requested`, as today. The remark is kept, but the work item goes back to implementation.
   - (c) Record nothing, reply with the approve command, and say the remark isn't recorded unless it's sent as feedback asking for a change.

   [Proposed] (c), because it keeps the decided rule (nothing recorded, exact command back) and doesn't silently drop what the requester said.

2. **The wrong round 1 records in 003 and 004.** `feedback/verification-9e5fa9a.md` (003) and `feedback/verification-4c4d6b9.md` (004) each record a round 1 `changes requested` that the requester meant as approval.
   - (a) Leave them as they are. Round 2 already records the approval, and earlier rounds are never edited.
   - (b) Add a note to each work item's `status.md` history, pointing to this work item, saying round 1 was meant as approval. The feedback files stay unchanged.

   [Proposed] (a), because `/gate` records are append-only and the approval that followed is already on record; this work item's own records explain what went wrong.
