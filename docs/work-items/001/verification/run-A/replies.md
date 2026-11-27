# Run A: executor replies (verbatim)

- **Skill source:** `git archive 19587e8 .claude/skills/spec`, extracted into an empty folder that is not a Git repository.
- **Executor:** a fresh subagent (claude-opus-5-5). It was given only the project root, the skill and the commands below, not the acceptance criteria.
- **Date:** 2026-11-27

## Invocation 1: `/spec Let me clear the quantity on an order line.`

Created work item `docs/work-items/001/`.

Summary of spec-v1:
- A person editing an order can clear the quantity on an order line. This comes straight from the request.
- The spec covers clearing one line's quantity and what that line shows after the order is saved and reopened.
- Proposed defaults: you clear it by emptying the quantity field. A line with no quantity shows an empty line total and adds nothing to the order total. Which orders can be edited stays the same.
- Acceptance criteria use an order with "Widget A, quantity 5" and "Widget B, quantity 2". Two criteria depend on the proposed answer to question 1 and are marked [Proposed].

Open questions:
1. **What clearing stores:** (a) an absent value, so the line stays and its quantity is empty after reopening; (b) zero; or (c) the line is removed. Proposed default: (a). "Clear" most directly means emptying the field. (b) would do the same as typing 0, and (c) would turn clearing into removing a line.

Next step: `/spec 001 <feedback or answers>` to revise, or `/spec 001 approve v1` to approve.

Files created: `docs/work-items/001/idea.md`, `docs/work-items/001/spec-v1.md`, `docs/work-items/001/status.md`

## Invocation 2: `/spec 001 Clearing stores an absent value. Removing the line stays a separate action.`

New revision: `docs/work-items/001/spec-v2.md`. Your feedback is saved verbatim in `docs/work-items/001/review-v1.md`.

Changes from v1:
1. Open question 1 is answered: clearing stores an absent value. It moved to Decisions (source: review-v1).
2. New decision: removing the line stays a separate action, so clearing never removes the line. Out of scope now says this directly (source: review-v1).
3. Example 1 now shows only the decided outcome. The outputs for options (b) and (c) are gone.
4. Acceptance criterion 2 is no longer [Proposed]. After saving and reopening, Widget A is still on the order and its quantity shows no value: neither 5 nor 0. This now follows from your decisions.
5. Correction: how an absent quantity is displayed (an empty quantity field) is now a separate proposed default with its own [Proposed] criterion 3. It's a display choice you haven't made yet.

Remaining open questions: none. Still-proposed defaults: you clear by emptying the field, an absent quantity shows as an empty field, a line with no quantity has an empty line total and adds nothing to the order total, and which orders can be edited stays the same.

Next step: `/spec 001 <feedback>` to revise again, or `/spec 001 approve v2` to approve.

Files created: `docs/work-items/001/review-v1.md`, `docs/work-items/001/spec-v2.md`. Modified: `docs/work-items/001/status.md`

## Invocation 3: `/spec 001 looks good`

To approve, run:

`/spec 001 approve v2`

Files created or modified: none.

## Invocation 4: `/spec 001 approve v2`

Approval recorded in `docs/work-items/001/status.md`:
- File: `docs/work-items/001/spec-v2.md`
- Hash (`git hash-object`): `74342b6c7cf080be1212fd2daa0df44bda39ea67`
- Date: 2026-11-27
- Approved by: requester, with `/spec 001 approve v2`

spec-v2 has no open questions but still contains [Proposed] items. This approval accepts the revision's proposed defaults, including the proposed answers to its 0 open question(s). Those defaults are: you clear by emptying the quantity field, an absent quantity shows as an empty field, a line with no quantity has an empty line total and adds nothing to the order total, and which orders can be edited stays the same.

Next stage: 5. Implementation (not started). Next actor: Claude, when you start implementation, on branch `feature/001-clear-order-line-quantity`. Nothing has been committed.

Files modified: `docs/work-items/001/status.md`

## Invocation 5: `/spec Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.`

Created work item `docs/work-items/002/`.

Summary of spec-v1:
- Three decisions come straight from your request: clearing a line's quantity stores an absent value, entering 0 stores zero, and both survive saving and reopening the order.
- Acceptance criteria check this after saving and reopening. A cleared Widget A shows no quantity (neither 5 nor 0), Widget B set to 0 shows 0, and the two stay distinct on the same order.
- Proposed defaults: an absent quantity shows as an empty field and zero shows as "0". Clearing never removes the line, matching work item 001. A line with no quantity has an empty line total, and a line with quantity 0 has a line total of 0.00.
- Triage notes that this overlaps work item 001, whose approved spec-v2 already decides that clearing stores an absent value. Work item 001 was not changed.

Open questions: none. Your request already states the rules.

Next step: `/spec 002 <feedback or answers>` to revise, or `/spec 002 approve v1` to approve.

Files created: `docs/work-items/002/idea.md`, `docs/work-items/002/spec-v1.md`, `docs/work-items/002/status.md`
