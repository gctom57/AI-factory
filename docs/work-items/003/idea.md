# 003 — Idea

- **Type:** product idea
- **Submitted:** 2026-11-27
- **Submitted by:** requester

## Original request

> As a requester, I want a small local dashboard that shows every work item's stage, next actor, review decisions and evidence at a glance, so I can see where things stand without opening each status.md.

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.**
- `README.md`: none exists.
- `CLAUDE-FACTORY-HANDOFF.md`: defines stages 1 to 10, and says the requester owns the review decisions. It says to "introduce new agents, services, or databases only when a concrete problem warrants them", and that "a repository command and a few files are sufficient for the first release". The requester's background is Java/Spring and Angular.
- `docs/work-items/001/status.md` and `docs/work-items/002/status.md`: both have `Title`, `Current stage` and `Next actor` header lines, an *Approval* table and an *Evidence* table with the same columns. Beyond that, they differ:
  - 001 has many extra header lines. It records its code review, verification and product review decisions only as prose (for example "Code review (fix round): commit `08db389` approved by the requester").
  - 002 records them as `/gate` feedback files under `feedback/` (one file per gate and commit, each round with an `Outcome:` line), linked from its Evidence table.
- `.claude/skills/spec/templates/status.md` and `.claude/skills/gate/`: the layouts that new work items follow.
- The repository has no application code, only skills, Markdown and smoke-test notes. Installed on this machine: Python 3.14.8, Node 24.21.0, OpenJDK 21.0.8.

**Reproduction.** not applicable

### User problem

The requester has to open each work item's `status.md` to learn its stage, who acts next, which review decisions have been made and where the evidence is. The files are long: 002's has 18 evidence rows and 15 history lines, and 001's header alone has 17 lines. As the number of work items grows, seeing where everything stands means reading more files, and the files aren't written in exactly the same way.

### Smallest demonstrable outcome

One local view that lists 001, 002 and 003, each on one line with its stage, next actor, latest review decision at each gate, and a link to its evidence. The requester can see from it, without opening any `status.md`, that 001 and 002 are in monitoring and that 003 is waiting for their spec review.

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. Form of the dashboard: a Claude command, a script that writes a static page, or a local web server.
2. Review decisions recorded only as prose (001's code review, verification and product review): show "not in a structured record", or try to extract them from the text.
