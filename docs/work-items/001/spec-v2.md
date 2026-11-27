# 001 — Specification v2: `/spec`, request → reviewable specification

- **Work item:** 001 ([idea](idea.md), [status](status.md))
- **Revision:** v2 (draft, not approved). Supersedes [spec-v1.md](spec-v1.md) after [review-v1.md](review-v1.md).
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** manual. `/spec` doesn't exist yet, so this revision was written interactively.

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's Claude's suggested default and needs the requester's review.

## Changes from v1

1. **All six open questions answered.** The answers moved to **Decisions** with source `review-v1`. Reason: the requester answered each question in review-v1, and every answer matched v1's proposed default.
2. **Approval hash defined precisely.** The hash is `git hash-object <file>`. Reason: when making the initial commit, Git warned that it converts line endings in this working copy (LF to CRLF). `git hash-object` applies the same normalization Git uses for storage, so the hash stays the same however the file is checked out, and it matches the file's blob ID once committed. A raw file checksum would change with line endings. This affects acceptance criterion 10.
3. **Bug-report triage tightened.** Acceptance criterion 3 now requires the reported reproduction steps to be recorded and reproduction marked "not attempted", instead of allowing an attempt. Reason: decision on question 4.
4. **Proposed defaults trimmed.** Proposed defaults that became decisions were removed from that section. The ones still open to review are the invocation forms for creating and revising, provenance, and revisions after approval.
5. **Open questions.** None remain.

## Intended user

The **requester**: the person who owns the product and the three review gates (spec, code, product). For the pilot that is the repository owner, working alone in a local repository with Claude Code. Their background is Java/Spring and Angular. They aren't expected to write the specification themselves; they review it, correct it and approve it.

## Summary

`/spec` turns a one-paragraph product idea or bug report into a work item. The work item holds:
- the request, preserved verbatim
- a short triage
- a numbered specification draft

The requester then reviews the draft. Each round of feedback produces a new numbered revision and leaves the earlier ones unchanged. Approval is recorded only when the requester explicitly approves one named revision.

## Example input and output

### Example A: the request leaves a business rule open (smoke test 1)

**Input**
```
/spec Let me clear the quantity on an order line.
```

**Output (abridged)**

The command creates `docs/work-items/NNN/` containing:
- `idea.md`: the request verbatim, and a triage noting that "clear" has more than one plausible meaning.
- `spec-v1.md`, including:
  ```markdown
  ## Open questions
  1. What should clearing the quantity do?
     - (a) Store an absent value (the line stays and has no quantity)
     - (b) Store zero (the line stays with quantity 0)
     - (c) Remove the order line
     These choices change what is saved, what totals show, and what the order looks like after reopening.
     [Proposed] (a), because it keeps "cleared" distinct from "zero" and from "deleted".
  ```
  None of (a), (b) or (c) appears as a decision or as an acceptance criterion that assumes one of them.
- `status.md`: stage *Spec review*, next actor *requester*.

**Follow-up input**
```
/spec NNN Clearing stores an absent value. Removing the line stays a separate action.
```

**Follow-up output**
- `review-v1.md` holds the feedback verbatim.
- `spec-v2.md` lists the answer under **Decisions** as *[Decided] Clearing stores an absent value (source: review-v1)*. It also adds matching acceptance criteria and has a *Changes from v1* section.
- `spec-v1.md` is unchanged.

**Approval input**
```
/spec NNN approve v2
```

**Approval output.** `status.md` records `spec-v2.md`, its `git hash-object` hash, the date and the requester's command verbatim.

### Example B: the request already states the rules (smoke test 2)

**Input**
```
/spec Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.
```

**Output (abridged).** `spec-v1.md` includes:
```markdown
## Decisions
- [Decided] Clearing the quantity stores an absent value. (source: request)
- [Decided] Entering zero stores zero. (source: request)
- [Decided] Both values survive saving and reopening the order. (source: request)

## Acceptance criteria
1. Given an order line with quantity 5, when the requester clears the quantity and saves,
   then reopening the order shows the line with no quantity (not 0).
2. Given an order line with quantity 5, when the requester enters 0 and saves,
   then reopening the order shows the line with quantity 0.
```
No open question asks the requester to re-decide either rule.

## Scope

### In scope
1. **Intake.** Create the next work item and preserve the original request verbatim.
2. **Triage.** Record the user problem, the smallest demonstrable outcome and the decisions needed. For bug reports, also record the reported reproduction steps and mark reproduction "not attempted".
3. **Specification draft.** It contains the intended user, example input and output, scope (in and out), observable acceptance criteria, decisions, proposed defaults and open questions.
4. **Revision.** Turn requester feedback into a new revision, keep the feedback verbatim, and keep earlier revisions unchanged.
5. **Approval recording.** Record approval of one explicitly named revision.
6. **Status.** After every `/spec` run, the work item shows the current stage, the next actor and links to the evidence.

### Out of scope (for this work item)
- Implementation, code review, verification, product review, ship and monitor stages. Each will be a later work item.
- Attempting to reproduce bug reports. A later work item can add this once there's a concrete project to reproduce against.
- Richer capture of review feedback (comment threads, later implementation questions, verification results). This is the planned next feature, to be specified with `/spec`.
- GitHub Issues, remotes, CI or any hosted tracker.
- Automation and unattended runs.
- An evaluation harness and held-out evaluation tickets. The two smoke tests above are not evaluation cases.
- Multiple requesters or concurrent editing.

## Decisions

**From the handoff and `/init`:**
- **[Decided]** The requester owns all three review decisions. *(handoff: "I own all three review decisions")*
- **[Decided]** Approval is recorded only when the requester explicitly approves a particular revision. *(handoff, first session step 4)*
- **[Decided]** Requested changes produce a new revision that preserves the previous one, with the reason for each substantive change summarized. *(handoff, first session step 4)*
- **[Decided]** The spec review keeps both the draft and the requester's feedback. *(handoff, stage 4)*
- **[Decided]** Each spec separates proposed defaults from the requester's decisions. *(handoff, first session step 3)*
- **[Decided]** Ambiguity is surfaced when plausible answers would change the product. Rules the request already states are not asked again. *(handoff, stage 3 and the acceptance exercise)*
- **[Decided]** Each work item keeps its current stage, its next actor and references to evidence, so work can resume in a fresh session. *(handoff, "How we build the factory with itself")*
- **[Decided]** A local work item is enough to start. Nothing is published to GitHub without asking. *(handoff, first session step 1)*
- **[Decided]** The first release is a repository command plus a few files. No new agents, services or databases are added without a concrete problem that needs them. *(handoff)*
- **[Decided]** The two order-line requests are the smoke tests. Different tickets are reserved for later evaluation. *(handoff, acceptance exercise)*
- **[Decided]** Implementation happens on a branch named `feature/NNN-slug` (this item: `feature/001-spec-command`). *(requester, during /init)*

**From review-v1:**
- **[Decided]** `/spec` is a Claude Code project skill at `.claude/skills/spec/SKILL.md`. It is user-triggered only (`disable-model-invocation: true`) because it writes files. Its template and writing rules are plain Markdown files next to it. *(review-v1, Q1: "project skill")*
- **[Decided]** `/spec` writes the draft at once and lists open questions in it. It doesn't ask the questions before writing. *(review-v1, Q2: "Write the draft at once")*
- **[Decided]** Status lives in a separate `status.md` per work item. `idea.md` is never rewritten after intake. *(review-v1, Q3: "in a separate status.md")*
- **[Decided]** For bug reports, the first release records the reported steps and marks reproduction "not attempted". *(review-v1, Q4: "record for now, reproduction depends on many things")*
- **[Decided]** An approval identifies the revision by file name plus content hash, computed as `git hash-object <file>`. `/spec` doesn't make commits. *(review-v1, Q5: "file name + hash". The hash command is a v2 clarification; see Changes from v1, item 2.)*
- **[Decided]** Approval uses the fixed command `/spec NNN approve vK`. *(review-v1, Q6: "a fixed command")*

## Proposed defaults

These need the requester's review.

- **[Proposed] Work-item layout.**
  ```
  docs/work-items/NNN/
    idea.md         original request (verbatim, never edited) + triage
    spec-v1.md      first draft; spec-v2.md, ... for later revisions (never edited after creation)
    review-v1.md    requester feedback on v1, verbatim; review-v2.md, ...
    status.md       current stage, next actor, approval record, evidence links
  ```
  `NNN` is a three-digit number, one higher than the highest existing work item (starting at `001`). This work item follows the layout.
- **[Proposed] Invocation forms for creating and revising.**
  - `/spec <request>` starts a new work item.
  - `/spec NNN <feedback or answers>` creates the next revision.

  The approval form is decided (see above).
- **[Proposed] Provenance.** Each revision records the model identifier and the workflow revision (the Git commit of the skill files). Either is written as `unknown` when it isn't available.
- **[Proposed] Revisions after approval.** A new revision after an approval sends the work item back to *Spec review*. The approval stays recorded against the old revision and doesn't carry over.

## Acceptance criteria

Each criterion can be checked by inspecting the files or running the command. "The repository" means any directory where the `/spec` skill files are present.

1. **New work item.** Given a repository whose highest work item is `NNN` (or which has no work items), when the requester runs `/spec <request>`, then `docs/work-items/<NNN+1>/` is created (`001` if none existed) with `idea.md`, `spec-v1.md` and `status.md`. No file outside that directory is created or changed.
2. **Request preserved.** The request text appears unchanged in the *Original request* section of `idea.md`.
3. **Triage present.** `idea.md` has a triage covering the user problem, the smallest demonstrable outcome and the decisions needed. For a bug report, it also lists the reported reproduction steps (or says none were given) and states "Reproduction: not attempted".
4. **Spec structure.** `spec-v1.md` contains these sections: intended user, example input and output, scope (in and out), decisions, proposed defaults, acceptance criteria and open questions. Every item in Decisions cites its source (request, or a named review file). Every proposed default is labeled **[Proposed]**.
5. **Observable criteria.** Each acceptance criterion describes behavior someone else could check (a given state, an action, and an observable result). None is stated only as an intention ("should be user-friendly").
6. **Ambiguity surfaced.** Smoke test 1: for "Let me clear the quantity on an order line.", `spec-v1.md` has an open question that distinguishes storing an absent value, storing zero and removing the line. None of the three is listed as a decision.
7. **No redundant questions.** Smoke test 2: for "Clearing the quantity stores an absent value. Entering zero stores zero. Both must survive saving and reopening the order.", all three rules appear as decisions with source "request" and are covered by acceptance criteria that include saving and reopening. No open question asks about them.
8. **Revision preserves history.** Given a work item whose latest revision is `spec-vK.md` with no approval, when the requester runs `/spec NNN <feedback>`, then:
   - `spec-vK.md` is byte-for-byte unchanged
   - `review-vK.md` contains the feedback verbatim
   - `spec-v(K+1).md` exists and has a *Changes from vK* section listing each substantive change with its reason
9. **Answers become decisions.** After the requester answers an open question in feedback, the next revision lists the answer under Decisions with the review file as its source and removes it from open questions. Smoke test 1: after the requester answers that clearing stores an absent value, `spec-v2.md` records that as a decision.
10. **Explicit approval only.** When the requester runs `/spec NNN approve vK` for an existing revision, `status.md` records:
    - the approved file name
    - the output of `git hash-object` for that file
    - the date
    - the requester's command verbatim

    Free-text approval ("looks good", "approved") records nothing. `/spec` replies with the exact approve command to run. A command that names a revision that doesn't exist records nothing and reports the error.
11. **Status always current.** After every `/spec` run, `status.md` shows the current stage, the next actor, the latest revision and links to the evidence files. A fresh session reading only `status.md` can say what happens next.
12. **Provenance.** Each `spec-vK.md` names the model identifier and the workflow revision, or `unknown` for either.
13. **Runs in a fresh project.** When the `/spec` skill files are copied into an empty directory, `/spec <request>` produces `docs/work-items/001/` that meets criteria 1–5.

## Open questions

None. All six v1 questions were answered in [review-v1.md](review-v1.md).
