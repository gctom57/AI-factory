# 002 — Specification v2: Gate feedback recorded on the work item, linked to commits

- **Work item:** 002 ([idea](idea.md), [status](status.md))
- **Revision:** v2. Supersedes [spec-v1.md](spec-v1.md) after [review-v1.md](review-v1.md).
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v1

1. **Open question 1 answered: a project command.** Moved to *Decisions*. Reason: review-v1, "1- a". The command's name and argument order (`/gate NNN <gate> <commit> <feedback>`) stay **[Proposed]**, because option (a) gave them only as an example; acceptance criterion 9 stays labeled.
2. **Open question 2 answered: the requester names the commit every time.** Moved to *Decisions*. New acceptance criterion 14 (a missing commit is refused). Reason: review-v1, "2- a".
3. **Open question 3 answered: requester's words plus a link to the report and its hash.** Moved to *Decisions*. Acceptance criterion 11 is now unlabeled for the link and hash; what happens when no report is found stays [Proposed] as criterion 15. Reason: review-v1, "3- b".
4. **Open question 4 answered: outcome recorded, `approve` advances, anything else returns to implementation.** Moved to *Decisions*. Acceptance criterion 10 is now unlabeled. Reason: review-v1, "4- b".
5. **Correction: case-insensitive `approve` split out.** v1 criterion 10 said "exactly `approve` (case-insensitive)". Option (b) said "exactly `approve`", so accepting `Approve` or `APPROVE` is my extension. It's now a separate [Proposed] default and criterion 16. Reason: keep unlabeled criteria to what was decided.
6. **Correction: how the verification report is found.** v1 criterion 11 assumed "a verification report file … for commit C" without saying how it is identified. Added a [Proposed] default: every `report.md` under the work item's `verification/` folder whose text contains C's full or 7-character hash is linked. Reason: the decision on question 3 needs a rule another person can check.
7. **Correction: minimum length of the commit argument.** The *Full hash* default now requires 7 to 40 hexadecimal characters. Reason: with the commit required (question 2), a feedback word that happens to be hexadecimal, such as "add" or "face", must not be read as a commit.
8. **Correction: next actor after a recorded outcome.** Added to the *Status* default: next actor Claude after `approved` at code review or verification, the requester after `approved` at product review (ship needs their approval), and Claude after `changes requested`. Reason: v1 Example 1 showed a next actor without a rule for it.

## Intended user

The **requester**: the person who owns the code review, verification and product review gates for every work item. They give feedback at each gate and want it kept exactly. A **later Claude session** (or another person) also uses the result: starting from the work-item folder alone, it needs to find what was said at each gate and which commit it was about.

## Example input and output

Commit hashes below are illustrative. Recording through a command, a commit named every time, the verification report link and the outcomes follow the decisions. The command's name and argument order are [Proposed].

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

**Input** (the verifier's report for `9b04e2d` is at `docs/work-items/002/verification/report.md` and names that commit)
```
/gate 002 verification 9b04e2d Fix first. Defect 2 matters; defect 3 can wait.
```

**Output.** `feedback/verification-9b04e2d.md` records the commit's full hash, outcome `changes requested`, the requester's words verbatim, and a line *Report: [verification/report.md](../verification/report.md), `git hash-object` `5e1c…` (40 hex)*. `status.md` moves to `5. Implementation`.

### Example 3: the commit can't be resolved

**Input**
```
/gate 002 product-review 1234567 Looks right to me.
```
(no commit `1234567` exists in the repository)

**Output.** Nothing is created or changed. The reply says `Commit 1234567 doesn't exist in this repository, so nothing was recorded.`

### Example 4: no commit named

**Input**
```
/gate 002 product-review Looks right to me.
```

**Output.** Nothing is created or changed. The reply says a commit is required and shows the form `/gate 002 product-review <commit> <feedback>`.

### Example 5: a later session traces the feedback

**Input.** A fresh session opens `docs/work-items/002/status.md`.

**Output.** Its evidence table has one row per recorded feedback, each linking a `feedback/…` file. Each file gives the gate, the full commit hash, the outcome and the requester's words. `git show 3f2a91c0d4e8b7a6c5f4e3d2c1b0a9f8e7d6c5b4` shows the commit the first remark was about.

## Scope

### In scope
1. Recording requester feedback at the code review, verification and product review gates on the work item, through a project command.
2. Linking each record to the exact commit it refers to, named by the requester.
3. Linking verification feedback to the verifier's report and its hash.
4. Recording each round's outcome (`approved` or `changes requested`) and moving the work item's stage accordingly.
5. Keeping every round of feedback, including several rounds on the same commit and at the same gate.
6. Making the records findable from the work item's `status.md`.

### Out of scope
- Spec review. `/spec` already records that feedback in `review-vK.md`, linked to a spec revision.
- Capturing feedback said in conversation without the command.
- Moving work item 001's existing gate records into the new format.
- Comments anchored to a file or line of the diff. Feedback can name files and lines in its text.
- Recording later implementation questions (Claude's questions during implementation and the requester's answers). The handoff lists them, but the request doesn't.
- A third outcome for comments that are neither an approval nor a change request.
- Reopening the spec automatically when product-review feedback changes intended behavior. The requester does that with `/spec`.
- Starting the next stage automatically (for example, running verification after a code-review approval).
- GitHub pull-request comments, remotes, CI or any hosted tracker.
- Committing the records. As with `/spec`, the requester decides when to commit.

## Decisions

- **[Decided]** Feedback from code review, verification and product review is recorded. *(source: request: "feedback from code review, verification and product review to be recorded")*
- **[Decided]** It is recorded on the work item. *(source: request: "recorded on the work item")*
- **[Decided]** Each record is linked to the exact commit or revision it refers to. *(source: request: "linked to the exact commit or revision it refers to")*
- **[Decided]** Nothing said at a gate is lost. *(source: request: "so that nothing said at a gate is lost")*
- **[Decided]** A later session can trace the feedback. *(source: request: "a later session can trace it")*
- **[Decided]** Feedback is recorded through a project command the requester runs. Only what the requester passes to the command is recorded. *(source: review-v1, Q1: "a")*
- **[Decided]** The requester names the commit every time; it is never filled in from `status.md` or `HEAD`. *(source: review-v1, Q2: "a")*
- **[Decided]** Verification feedback records the requester's words plus a link to the verifier's report and the report's `git hash-object` hash. *(source: review-v1, Q3: "b")*
- **[Decided]** Each record carries an outcome. Feedback that is exactly `approve` records `approved` and advances the work item to the next stage; anything else records `changes requested` and returns the work item to implementation. *(source: review-v1, Q4: "b")*

## Proposed defaults

- **[Proposed] Command form.** `/gate NNN <gate> <commit> <feedback>`, where `<gate>` is `code-review`, `verification` or `product-review`. Like `/spec`, it is a user-triggered project skill. Reason: option (a) of question 1 gave this as its example; the name `/gate` avoids clashing with Claude Code's built-in commands such as `/review`.
- **[Proposed] Verbatim.** The requester's words are stored exactly as given, in a Markdown blockquote, as `/spec` does for spec feedback. Reason: a summary or paraphrase is the most likely way for something said at a gate to get lost.
- **[Proposed] Layout.** One file per gate and commit: `docs/work-items/NNN/feedback/<gate>-<7-character hash>.md`. A further round on the same gate and commit is appended as a new dated *Feedback (verbatim)* section with its own outcome; earlier sections are never edited. Reason: mirrors `review-vK.md`; the file name alone shows gate and commit.
- **[Proposed] Full hash.** The commit argument must be 7 to 40 hexadecimal characters. The record stores the full 40-character hash, resolved with `git rev-parse --verify <commit>^{commit}`. The file name and replies use the 7-character form. An argument that matches no commit, or more than one, is refused and nothing is recorded. Reason: a short hash can become ambiguous as the repository grows, and "exact commit" needs the full one. The minimum length keeps a hexadecimal-looking word such as "add" from being read as a commit.
- **[Proposed] Finding the verification report.** Every file named `report.md` under `docs/work-items/NNN/verification/` (at any depth) whose text contains the commit's full or 7-character hash is linked, each with its `git hash-object` hash. If none is found, the record says `Report: unknown`. Reason: in 001, reports live in that folder and name the commit they checked; linking every match avoids guessing between rounds.
- **[Proposed] Case of `approve`.** `Approve` and `APPROVE` count as `approve`. Anything with other words, such as `approve, but rename the folder`, is `changes requested`. Reason: consistent with `/spec NNN approve vK`, which is case-insensitive.
- **[Proposed] Status.** Each record adds an evidence row (gate, linked file, commit, outcome, date) and a history line to `status.md`, and sets the stage and next actor. After `approved`: code review → `7. Verification`, next actor Claude; verification → `8. Product review`, next actor Claude (to prepare the candidate); product review → `9. Ship`, next actor requester (to approve the release). After `changes requested`: `5. Implementation`, next actor Claude. Earlier rows, lines and approval records are never removed or rewritten. Reason: `status.md` is where a fresh session resumes, the stage order is the handoff's table, and 001 showed in-place summaries being rewritten.
- **[Proposed] Provenance.** Each record lists the model identifier and the workflow revision (the commit that last touched the command's files), or `unknown`, as `/spec` does. Reason: the handoff asks for both and for unavailable evidence to be labeled unknown. This and the next item come from the handoff, not from the request, so they need review.
- **[Proposed] History rewriting.** A commit that received gate feedback is not amended, rebased or squashed away, so its hash keeps resolving. The workflow states this; it doesn't enforce it. Reason: if the commit disappears, the link breaks and the feedback can no longer be traced to code.
- **[Proposed] Files and Git.** The command creates or changes files only in `docs/work-items/NNN/` and doesn't commit, push or branch. It needs a Git repository; outside one, it records nothing and says why. Reason: same rules as `/spec`.

## Acceptance criteria

1. **Code review recorded.** Given work item 002 at code review of commit C, when the requester runs the command with the code review gate, commit C and feedback, then a file under `docs/work-items/002/` contains that feedback, names the code review gate and identifies commit C.
2. **Verification recorded.** Given the same work item at verification of commit C, when the requester runs the command with the verification gate, commit C and feedback, then a file under `docs/work-items/002/` contains it, names the verification gate and identifies commit C.
3. **Product review recorded.** Given the same work item at product review of commit C, when the requester runs the command with the product review gate, commit C and feedback, then a file under `docs/work-items/002/` contains it, names the product review gate and identifies commit C.
4. **Nothing lost across rounds.** Given feedback already recorded for commit C at a gate, when the requester gives further feedback at the same gate, on C and then on a newer commit D, then all three pieces of feedback are present in the work item afterwards, and the first is byte-for-byte unchanged.
5. **Traceable from a fresh session.** Given a work item with feedback recorded at all three gates, when a fresh session starts from the work-item folder only, then it can reach every recorded piece of feedback by following links from `status.md`, and for each one the identified commit exists in the repository (`git cat-file -e <hash>^{commit}` succeeds).
6. **[Proposed] Verbatim.** Given feedback containing line breaks, Markdown and the word "approve" in the middle of a sentence, when it is recorded, then the blockquote in the record reproduces it exactly, character for character.
7. **[Proposed] Full hash.** Given the requester names commit C by its 7-character form, when feedback is recorded, then the record contains C's 40-character hash and the file is named `<gate>-<7 characters>.md`.
8. **[Proposed] Bad commit refused.** Given a commit argument that matches no commit, matches more than one, or isn't 7 to 40 hexadecimal characters, when the requester runs the command, then no file in the work item is created or changed and the reply names the argument and the reason.
9. **[Proposed] Command forms.** Given work item 002 exists, when the requester runs `/gate 002 <gate> <commit> <feedback>` with `<gate>` one of `code-review`, `verification`, `product-review`, then feedback is recorded as above. Given a gate name outside that list, or a work item that doesn't exist, then nothing is created or changed and the reply lists the valid forms.
10. **Outcome.** Given a work item at code review of commit C, when the requester records feedback that is exactly `approve`, then the record shows outcome `approved` and `status.md` shows the next stage, verification. Given the same starting state, when the feedback is anything else, then the record shows outcome `changes requested` and `status.md` shows stage implementation. The same holds at verification (next stage: product review) and product review (next stage: ship).
11. **Verification report linked.** Given a verification report in the work item that names commit C, when the requester records verification feedback on C, then the record links the report and gives its `git hash-object` hash, and that hash matches the report file at the time of recording.
12. **[Proposed] Status additive.** Given `status.md` with existing evidence rows, history lines and an approval record, when feedback is recorded, then one evidence row and one history line are added, and every earlier row, line and approval record is unchanged.
13. **[Proposed] Scope of changes.** Given a Git repository with a clean working tree, when feedback is recorded, then `git status --porcelain` shows changes only under `docs/work-items/NNN/`, and no new commit, branch or tag exists.
14. **Commit required.** Given work item 002, when the requester runs the command with a gate and feedback but no commit, then no file in the work item is created or changed, and the reply says a commit is required.
15. **[Proposed] No report found.** Given no `report.md` under `verification/` names commit C, when the requester records verification feedback on C, then the record says `Report: unknown` and the feedback is still recorded.
16. **[Proposed] Case of `approve`.** Given a work item at code review of commit C, when the feedback is `APPROVE`, then the record shows outcome `approved`; when it is `approve, but rename the folder`, the outcome is `changes requested`.

## Open questions

None.
