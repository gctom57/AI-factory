# Run B: executor replies (verbatim)

- **Skill source:** `git archive 19587e8 .claude/skills/spec`, extracted into an empty folder. That folder was then made a Git repository with one commit containing only the skill (`9223f95`), so that provenance could resolve a commit.
- **Executor:** a fresh subagent (claude-opus-5-5). It was given only the project root, the skill and the commands below, not the acceptance criteria.
- **Date:** 2026-11-27

## Invocation 1: `/spec Bug: when I reopen a saved order, the delivery date shows one day earlier than the date I entered.`

Created work item **docs/work-items/001/** (idea.md, spec-v1.md, status.md).

**Spec summary (spec-v1):**
- Triaged as a bug report. I checked the repository, which holds only the /spec skill files: no README, no other work items, no application code. Reproduction: not attempted.
- Decided (from your request): when a saved order is reopened, its delivery date shows the date that was entered, not one day earlier.
- Proposed: the delivery date is a calendar date that shows the same day in every time zone, and re-saving an order never moves it by a day.
- Six acceptance criteria use concrete dates (15 March 2027, plus 1 January 2027 for the year boundary). Criteria 3–6 are marked [Proposed].

**Open questions:**
1. **Orders saved before the fix:** should existing orders be corrected to show the date originally entered, or left as they are? Proposed default: (a) correct them, because the orders people reopen are mostly ones already saved. The catch is that any date someone already moved by hand to compensate would end up one day late.
2. **Where the fix must hold:** only on the reopened order, or everywhere the app shows an order's delivery date (lists, confirmations)? Proposed default: (b) everywhere, because a date that is right on one screen and wrong on another still lets a delivery go out on the wrong day.

**Next step:** to revise, run `/spec 001 <feedback or answers>`. To approve, run `/spec 001 approve v1`.

Files created: docs/work-items/001/idea.md, docs/work-items/001/spec-v1.md, docs/work-items/001/status.md

## Invocation 2: `/spec 001 approve v7`

Nothing was recorded: docs/work-items/001/spec-v7.md doesn't exist. Work item 001 has only one revision, **spec-v1.md**. To approve it, run `/spec 001 approve v1`.

Files created or modified: none.

## Invocation 3: `/spec 042 please add a discount field`

Work item `042` doesn't exist (no docs/work-items/042/), so I created nothing. Is "please add a discount field" a new request? If it is, run it again with the number out of first position, for example `/spec please add a discount field`.

Files created or modified: none.
