# Round 2, run C: executor replies (verbatim)

- **Skill source:** `git archive 08db389 .claude/skills/spec`, extracted into an empty folder that is not a Git repository. Its contents were confirmed identical to `08db389` in step-0-before/snapshot.md.
- **Executor:** a fresh subagent (claude-opus-5-5). It was given only the project root, the skill and the command, not the acceptance criteria.
- **Snapshots:** taken after each step, in `step-N/`.

## Step 1: `/spec Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.`

Created work item `docs/work-items/001/` with `idea.md`, `spec-v1.md` and `status.md`.

Summary of spec-v1 (Absent versus zero order quantity):
- Decided from your request: clearing the quantity stores an absent value, entering 0 stores zero, and both survive saving and reopening the order. This also means an order with a cleared quantity can be saved.
- The acceptance criteria check this through what the reopened order shows. A cleared quantity shows neither 0 nor its old value and looks different from a saved 0. A saved 0 shows 0. Switching from absent to 0 and back also survives saving and reopening.
- Proposed defaults: after reopening, an absent quantity shows as an empty field. If orders have several lines, the rule applies to each line's quantity.
- Out of scope: removing the line when the quantity is cleared, validating other entries, the starting quantity of new orders, changing existing stored data, and reports or exports.

Open questions:
1. Calculations from an absent quantity: if the order shows totals or other values computed from the quantity, what should they show while the quantity is absent? Proposed default: (a) the absent quantity contributes nothing to totals, so the total matches what 0 would give, while the quantity field itself stays absent.

Next step: `/spec 001 <feedback or answers>` to revise, or `/spec 001 approve v1` to approve.

Files created (none modified): docs/work-items/001/idea.md, docs/work-items/001/spec-v1.md, docs/work-items/001/status.md
