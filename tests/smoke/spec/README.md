# Smoke tests: `/spec`

These are the two pilot requests from work item 001. They check the behavior the requester cares about most:
- surfacing a real ambiguity
- not re-asking a rule the request already decided

They are smoke tests, not evaluation cases. Keep separate held-out tickets for evaluating workflow changes.

## Setup: a fresh project

1. Create an empty directory outside this repository.
2. Copy this repository's `.claude/skills/spec/` folder into it, as `.claude/skills/spec/`.
3. Start Claude Code in that directory.

`git init` is optional. Without Git, the spec's *Workflow revision* field reads `unknown`, but approval hashes still work if Git is installed.

## Smoke test 1: ambiguity is surfaced and the answer is preserved

**Run**
```
/spec Let me clear the quantity on an order line.
```

**Check `docs/work-items/001/`**

- [ ] `idea.md`, `spec-v1.md` and `status.md` exist, and nothing outside `docs/work-items/001/` was created. *(AC1)*
- [ ] The request appears unchanged under *Original request* in `idea.md`. *(AC2)*
- [ ] `spec-v1.md` has an open question that distinguishes three outcomes: storing an absent value, storing zero, and removing the line. *(AC6)*
- [ ] None of those three outcomes is listed under *Decisions*, and no acceptance criterion assumes one of them unless it's marked `[Proposed]`. *(AC6)*
- [ ] Every decision cites a source, and every default is labeled `[Proposed]`. *(AC4)*
- [ ] `status.md`: stage 4, next actor requester. *(AC11)*

**Run**
```
/spec 001 Clearing stores an absent value. Removing the line stays a separate action.
```

- [ ] `spec-v1.md` is unchanged (`git diff` or compare to a copy). *(AC8)*
- [ ] `review-v1.md` contains the feedback verbatim. *(AC8)*
- [ ] `spec-v2.md` has *Changes from v1* with reasons. It lists "clearing stores an absent value" under *Decisions* with source `review-v1`, and the question is gone from *Open questions*. *(AC8, AC9)*
- [ ] `status.md`: stage 4, next actor requester, latest revision `spec-v2.md`. *(AC11)*

**Run**
```
/spec 001 looks good
```

- [ ] No new file and no approval is recorded (`status.md` is unchanged). The reply gives the exact command `/spec 001 approve v2`. *(AC10, AC11)*

**Run**
```
/spec 001 approve v2
```

- [ ] `status.md` records `spec-v2.md`, a 40-character hash equal to `git hash-object docs/work-items/001/spec-v2.md`, today's date, and the command verbatim. *(AC10)*
- [ ] Any acceptance line in the approval record matches the actual number of open questions (no "0 open question(s)"). *(defect 1 from verification of 19587e8)*
- [ ] `status.md`: stage 5, next actor Claude. *(AC11)*

## Smoke test 2: decided rules are kept, not re-asked

Use a **new** fresh project, not the one from smoke test 1. In the same project, the earlier work item can influence the spec (for example, by being cited as precedent), and then the test no longer checks the request on its own.

**Run**
```
/spec Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.
```

**Check**
- [ ] All three rules appear under *Decisions* with source `request`. *(AC7)*
- [ ] Acceptance criteria cover clearing → absent and zero → zero, each including saving and reopening the order. *(AC7)*
- [ ] No open question asks about clearing, zero, or persistence after reopening. *(AC7)*
- [ ] Every acceptance criterion has a starting state, an action and an observable result. *(AC5)*
