# 002 — Specification v1: Gate feedback recorded on the work item, linked to commits

- **Work item:** 002 ([idea](idea.md), [status](status.md))
- **Revision:** v1
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Intended user

The **requester**: the person who owns the code review, verification and product review gates for every work item. They give feedback at each gate and want it kept exactly. A **later Claude session** (or another person) also uses the result: starting from the work-item folder alone, it needs to find what was said at each gate and which commit it was about.

## Example input and output

Commit hashes below are illustrative. The command name and forms are the [Proposed] answer to open question 1; the outcome behavior is the [Proposed] answer to open question 4.

### Example 1: code review requests changes, then approves a later commit

**Input** (work item 002, branch `feature/002-gate-feedback`, candidate commit `3f2a91c`)
```
/gate 002 code-review 3f2a91c The record accepts a short hash that matches two commits. Refuse it instead.
```

**Output**
- New file `docs/work-items/002/feedback/code-review-3f2a91c.md`:
  ```markdown
  # 002 — Code review of 3f2a91c

  - **Gate:** code review
  - **Commit:** `3f2a91c0d4e8b7a6c5f4e3d2c1b0a9f8e7d6c5b4`

  ## Feedback (verbatim), 2026-11-28

  - **Outcome:** changes requested

  > The record accepts a short hash that matches two commits. Refuse it instead.
  ```
- `status.md`: a new evidence row linking that file and naming `3f2a91c`, a history line, stage `5. Implementation`, next actor Claude.

**Follow-up input**, after Claude makes commit `9b04e2d`:
```
/gate 002 code-review 9b04e2d approve
```

**Follow-up output**
- New file `feedback/code-review-9b04e2d.md` with outcome `approved` and the feedback `approve`, verbatim.
- `feedback/code-review-3f2a91c.md` is unchanged.
- `status.md`: stage `7. Verification`, next actor Claude.

### Example 2: verification, with a link to the verifier's report

**Input** (the verifier's report for `9b04e2d` is at `docs/work-items/002/verification/report.md`)
```
/gate 002 verification 9b04e2d Fix first. Defect 2 matters; defect 3 can wait.
```

**Output.** `feedback/verification-9b04e2d.md` records the commit's full hash, outcome `changes requested`, the requester's words verbatim, and a line *Report: [verification/report.md](../verification/report.md), `git hash-object` `5e1c…` (40 hex)*.

### Example 3: the commit can't be resolved

**Input**
```
/gate 002 product-review 1234567 Looks right to me.
```
(no commit `1234567` exists in the repository)

**Output.** Nothing is created or changed. The reply says `Commit 1234567 doesn't exist in this repository, so nothing was recorded.`

### Example 4: a later session traces the feedback

**Input.** A fresh session opens `docs/work-items/002/status.md`.

**Output.** Its evidence table has one row per recorded feedback, each linking a `feedback/…` file. Each file gives the gate, the full commit hash and the requester's words. `git show 3f2a91c0d4e8b7a6c5f4e3d2c1b0a9f8e7d6c5b4` shows the commit the first remark was about.

## Scope

### In scope
1. Recording requester feedback at the code review, verification and product review gates on the work item.
2. Linking each record to the exact commit it refers to.
3. Keeping every round of feedback, including several rounds on the same commit and at the same gate.
4. Making the records findable from the work item's `status.md`.

### Out of scope
- Spec review. `/spec` already records that feedback in `review-vK.md`, linked to a spec revision.
- Moving work item 001's existing gate records into the new format.
- Comments anchored to a file or line of the diff. Feedback can name files and lines in its text.
- Recording later implementation questions (Claude's questions during implementation and the requester's answers). The handoff lists them, but the request doesn't.
- Starting the next stage automatically (for example, running verification after a code-review approval).
- GitHub pull-request comments, remotes, CI or any hosted tracker.
- Committing the records. As with `/spec`, the requester decides when to commit.

## Decisions

- **[Decided]** Feedback from code review, verification and product review is recorded. *(source: request: "feedback from code review, verification and product review to be recorded")*
- **[Decided]** It is recorded on the work item. *(source: request: "recorded on the work item")*
- **[Decided]** Each record is linked to the exact commit or revision it refers to. *(source: request: "linked to the exact commit or revision it refers to")*
- **[Decided]** Nothing said at a gate is lost. *(source: request: "so that nothing said at a gate is lost")*
- **[Decided]** A later session can trace the feedback. *(source: request: "a later session can trace it")*

## Proposed defaults

- **[Proposed] Verbatim.** The requester's words are stored exactly as given, in a Markdown blockquote, as `/spec` does for spec feedback. Reason: a summary or paraphrase is the most likely way for something said at a gate to get lost.
- **[Proposed] Layout.** One file per gate and commit: `docs/work-items/NNN/feedback/<gate>-<7-character hash>.md`, where `<gate>` is `code-review`, `verification` or `product-review`. A further round on the same gate and commit is appended as a new dated *Feedback (verbatim)* section; earlier sections are never edited. Reason: mirrors `review-vK.md`; the file name alone shows gate and commit.
- **[Proposed] Full hash.** The record stores the full 40-character commit hash, resolved with `git rev-parse --verify <commit>^{commit}`. The file name and replies use the 7-character form. A short hash that matches more than one commit, or none, is refused and nothing is recorded. Reason: a short hash can become ambiguous as the repository grows; "exact commit" needs the full one.
- **[Proposed] Status.** Each record adds an evidence row (gate, linked file, commit, date) and a history line to `status.md`. Earlier rows, lines and approval records are never removed or rewritten. Reason: `status.md` is where a fresh session resumes, and 001 showed in-place summaries being rewritten.
- **[Proposed] Provenance.** Each record lists the model identifier and the workflow revision (the commit that last touched the command's files), or `unknown`, as `/spec` does. Reason: the handoff asks for both and for unavailable evidence to be labeled unknown. This and the next item come from the handoff, not from the request, so they need review.
- **[Proposed] History rewriting.** A commit that received gate feedback is not amended, rebased or squashed away, so its hash keeps resolving. The workflow states this; it doesn't enforce it. Reason: if the commit disappears, the link breaks and the feedback can no longer be traced to code.
- **[Proposed] Files and Git.** The command creates or changes files only in `docs/work-items/NNN/` and doesn't commit, push or branch. It needs a Git repository; outside one, it records nothing and says why. Reason: same rules as `/spec`.

## Acceptance criteria

1. **Code review recorded.** Given work item 002 at code review of commit C, when the requester gives feedback at that gate, then a file under `docs/work-items/002/` contains that feedback, names the code review gate and identifies commit C.
2. **Verification recorded.** Given the same work item at verification of commit C, when the requester gives feedback at that gate, then a file under `docs/work-items/002/` contains it, names the verification gate and identifies commit C.
3. **Product review recorded.** Given the same work item at product review of commit C, when the requester gives feedback at that gate, then a file under `docs/work-items/002/` contains it, names the product review gate and identifies commit C.
4. **Nothing lost across rounds.** Given feedback already recorded for commit C at a gate, when the requester gives further feedback at the same gate, on C and then on a newer commit D, then all three pieces of feedback are present in the work item afterwards, and the first is byte-for-byte unchanged.
5. **Traceable from a fresh session.** Given a work item with feedback recorded at all three gates, when a fresh session starts from the work-item folder only, then it can reach every recorded piece of feedback by following links from `status.md`, and for each one the identified commit exists in the repository (`git cat-file -e <hash>^{commit}` succeeds).
6. **[Proposed] Verbatim.** Given feedback containing line breaks, Markdown and the word "approve" in the middle of a sentence, when it is recorded, then the blockquote in the record reproduces it exactly, character for character.
7. **[Proposed] Full hash.** Given the requester names commit C by its 7-character form, when feedback is recorded, then the record contains C's 40-character hash and the file is named `<gate>-<7 characters>.md`.
8. **[Proposed] Bad commit refused.** Given a commit argument that matches no commit, or more than one, when the requester runs the command, then no file in the work item is created or changed and the reply names the argument and the reason.
9. **[Proposed] Command forms.** Given work item 002 exists, when the requester runs `/gate 002 <gate> <commit> <feedback>` with `<gate>` one of `code-review`, `verification`, `product-review`, then feedback is recorded as above. Given a gate name outside that list, or a work item that doesn't exist, then nothing is created or changed and the reply lists the valid forms.
10. **[Proposed] Outcome.** Given a recorded round, when the feedback is exactly `approve` (case-insensitive, nothing else), then the record shows outcome `approved` and `status.md` moves to the next stage (code review → `7. Verification`, verification → `8. Product review`, product review → `9. Ship`). When it is anything else, the record shows outcome `changes requested` and `status.md` moves to `5. Implementation`.
11. **[Proposed] Verification report linked.** Given a verification report file exists in the work item for commit C, when the requester records verification feedback on C, then the record links the report and gives its `git hash-object` hash. If no report file exists, the record says `Report: unknown`.
12. **[Proposed] Status additive.** Given `status.md` with existing evidence rows, history lines and an approval record, when feedback is recorded, then one evidence row and one history line are added, and every earlier row, line and approval record is unchanged.
13. **[Proposed] Scope of changes.** Given a Git repository with a clean working tree, when feedback is recorded, then `git status --porcelain` shows changes only under `docs/work-items/NNN/`, and no new commit, branch or tag exists.

## Open questions

1. **How feedback gets recorded.**
   - (a) A project command the requester runs, for example `/gate NNN <gate> <commit> <feedback>`: only what the requester passes to the command is recorded. Something said in conversation without the command isn't.
   - (b) Claude records automatically whatever the requester says in reply at a gate: nothing typed is missed, but remarks not meant as gate feedback get recorded too, and it relies on every session following the instruction, which is harder to check.
   - (c) Both: the command, and Claude also records conversational replies at a gate in the same format.
   [Proposed] (a), because the requester controls exactly what goes on the record, it works the same in any fresh session, and it is checkable like `/spec`. The name `/gate` avoids clashing with Claude Code's built-in commands such as `/review`.
2. **Which commit a record links to.**
   - (a) The requester names the commit every time.
   - (b) If omitted, use the candidate commit named in `status.md`.
   - (c) If omitted, use the current `HEAD`.
   (b) and (c) save typing but can silently link feedback to the wrong commit, for example when `HEAD` has moved past the reviewed commit.
   [Proposed] (a), because a guessed commit would break traceability without anyone noticing.
3. **Verification feedback.** At verification, the verifier (a fresh session) writes a report, and the requester then decides.
   - (a) Record only the requester's words.
   - (b) Record the requester's words plus a link to the verifier's report and its `git hash-object` hash.
   - (c) Treat the report itself as the feedback and copy it into the record.
   [Proposed] (b), because the report is already kept as a file, and a link with its hash makes it traceable without duplicating it.
4. **Gate decisions.**
   - (a) Records hold feedback only. Approvals and stage changes are handled separately, as in 001.
   - (b) Each record also carries an outcome: exactly `approve` records `approved` and advances the stage; anything else records `changes requested` and returns the work item to implementation.
   - (c) Like (b), plus a third outcome for a comment that is neither an approval nor a change request.
   (a) leaves approvals as free words in `status.md`, as in 001 (`approved`, `approve`, `Accept`). (b) and (c) make approval explicit, as `/spec NNN approve vK` does for specs.
   [Proposed] (b), because it records the decision next to the words and the commit, and matches the handoff: requested changes at code review and verification return to implementation, and a product-review defect goes back to implementation. A product-review remark that changes intended behavior would still need the requester to reopen the spec with `/spec`.
