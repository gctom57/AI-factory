# 002 — Specification v3: Gate feedback recorded on the work item, linked to commits

- **Work item:** 002 ([idea](idea.md), [status](status.md))
- **Revision:** v3. Supersedes [spec-v2.md](spec-v2.md) after [review-v2.md](review-v2.md).
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** 2026-11-27
- **Model:** claude-opus-5-5
- **Workflow revision:** 08db389

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

## Changes from v2

1. **Capitalization of `approve` decided.** `Approve`, `APPROVE` and other capitalizations count as `approve`. Moved from *Proposed defaults* to *Decisions*; acceptance criterion 16 is now unlabeled. Reason: review-v2, "5- let's allow other capitalization." This refines the Q4 decision "exactly `approve`": the word must still stand alone.
2. **How the verification report is found decided.** Moved from *Proposed defaults* to *Decisions*, including `Report: unknown` when none is found. Acceptance criterion 15 is now unlabeled, and new criterion 17 checks that every matching report is linked. Reason: review-v2, "6- ok."
3. **Next actor after each outcome decided.** That part of the *Status* default moved to *Decisions*, together with the stage moves it goes with. New unlabeled acceptance criterion 18. The rule that `status.md` is only added to, never rewritten, stays [Proposed]. Reason: review-v2, "8- ok".
4. **Minimum length of the commit argument explained, and made open question 5.** The requester asked "which commit". The rule is about the commit hash the requester types in the command (for example `3f2a91c` in `/gate 002 code-review 3f2a91c …`), not about a different commit. The *Full hash* default now explains this with an example, and the length rule is the open question. Reason: review-v2, "7- not sure I understand, which commit."

## Intended user

The **requester**: the person who owns the code review, verification and product review gates for every work item. They give feedback at each gate and want it kept exactly. A **later Claude session** (or another person) also uses the result: starting from the work-item folder alone, it needs to find what was said at each gate and which commit it was about.

## Example input and output

Commit hashes below are illustrative. Recording through a command, a commit named every time, the verification report link, the outcomes and the next actor follow the decisions. The command's name and argument order are [Proposed].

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
/gate 002 code-review 9b04e2d Approve
```

**Follow-up output**
- New file `feedback/code-review-9b04e2d.md` with outcome `approved` and the feedback `Approve`, verbatim.
- `feedback/code-review-3f2a91c.md` is unchanged.
- `status.md`: stage `7. Verification`, next actor Claude.

### Example 2: verification, with a link to the verifier's report

**Input** (the verifier's report for `9b04e2d` is at `docs/work-items/002/verification/report.md` and names that commit)
```
/gate 002 verification 9b04e2d Fix first. Defect 2 matters; defect 3 can wait.
```

**Output.** `feedback/verification-9b04e2d.md` records the commit's full hash, outcome `changes requested`, the requester's words verbatim, and a line *Report: [verification/report.md](../verification/report.md), `git hash-object` `5e1c…` (40 hex)*. `status.md` moves to `5. Implementation`, next actor Claude.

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

### Example 5: a word in the commit's place that looks like a hash

This is the case open question 5 is about.

**Input.** The requester forgets the commit, and the feedback happens to start with a word made only of the letters a to f:
```
/gate 002 code-review added tests don't cover an empty quantity
```

**Output with the [Proposed] answer (minimum 7 characters).** `added` has 5 characters, so it isn't accepted as a commit. Nothing is recorded, and the reply says a commit is required.

**Output if any length Git accepts were allowed (4 or more).** If some commit's hash starts with `added`, the feedback `tests don't cover an empty quantity` would be recorded against that unrelated commit.

### Example 6: a later session traces the feedback

**Input.** A fresh session opens `docs/work-items/002/status.md`.

**Output.** Its evidence table has one row per recorded feedback, each linking a `feedback/…` file. Each file gives the gate, the full commit hash, the outcome and the requester's words. `git show 3f2a91c0d4e8b7a6c5f4e3d2c1b0a9f8e7d6c5b4` shows the commit the first remark was about.

## Scope

### In scope
1. Recording requester feedback at the code review, verification and product review gates on the work item, through a project command.
2. Linking each record to the exact commit it refers to, named by the requester.
3. Linking verification feedback to the verifier's report and its hash.
4. Recording each round's outcome (`approved` or `changes requested`) and moving the work item's stage and next actor accordingly.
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
- **[Decided]** Capitalization doesn't matter: `Approve`, `APPROVE` and other capitalizations count as `approve`. Feedback with any other words, such as `approve, but rename the folder`, is still `changes requested`. *(source: review-v2: "let's allow other capitalization"; the second sentence follows from the Q4 decision)*
- **[Decided]** The verification report is found this way: every file named `report.md` under `docs/work-items/NNN/verification/` (at any depth) whose text contains the commit's full or 7-character hash is linked, each with its `git hash-object` hash. If none is found, the record says `Report: unknown`. *(source: review-v2, "6- ok", accepting spec-v2's proposed default)*
- **[Decided]** Stage and next actor after each outcome. After `approved`: code review → `7. Verification`, next actor Claude; verification → `8. Product review`, next actor Claude (to prepare the candidate); product review → `9. Ship`, next actor requester (to approve the release). After `changes requested`: `5. Implementation`, next actor Claude. *(source: review-v2, "8- ok", accepting spec-v2's proposed rule)*

## Proposed defaults

- **[Proposed] Command form.** `/gate NNN <gate> <commit> <feedback>`, where `<gate>` is `code-review`, `verification` or `product-review`. Like `/spec`, it is a user-triggered project skill. Reason: option (a) of question 1 gave this as its example; the name `/gate` avoids clashing with Claude Code's built-in commands such as `/review`.
- **[Proposed] Verbatim.** The requester's words are stored exactly as given, in a Markdown blockquote, as `/spec` does for spec feedback. Reason: a summary or paraphrase is the most likely way for something said at a gate to get lost.
- **[Proposed] Layout.** One file per gate and commit: `docs/work-items/NNN/feedback/<gate>-<7-character hash>.md`. A further round on the same gate and commit is appended as a new dated *Feedback (verbatim)* section with its own outcome; earlier sections are never edited. Reason: mirrors `review-vK.md`; the file name alone shows gate and commit.
- **[Proposed] Full hash.** The commit is the hash the requester types in the command, right after the gate name (`3f2a91c` in `/gate 002 code-review 3f2a91c …`). The record stores that commit's full 40-character hash, resolved with `git rev-parse --verify <commit>^{commit}`. The file name and replies use the 7-character form. A typed hash that matches no commit, or more than one, is refused and nothing is recorded. The typed hash must also be 7 to 40 characters long (see open question 5). Reason: a short hash can become ambiguous as the repository grows, and "exact commit" needs the full one.
- **[Proposed] Status additive.** Each record adds an evidence row (gate, linked file, commit, outcome, date) and a history line to `status.md`, besides setting the stage and next actor. Earlier rows, lines and approval records are never removed or rewritten. Reason: `status.md` is where a fresh session resumes, and 001 showed in-place summaries being rewritten.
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
8. **[Proposed] Bad commit refused.** Given a typed commit that matches no commit, matches more than one, or isn't 7 to 40 hexadecimal characters, when the requester runs the command, then no file in the work item is created or changed and the reply names what was typed and the reason.
9. **[Proposed] Command forms.** Given work item 002 exists, when the requester runs `/gate 002 <gate> <commit> <feedback>` with `<gate>` one of `code-review`, `verification`, `product-review`, then feedback is recorded as above. Given a gate name outside that list, or a work item that doesn't exist, then nothing is created or changed and the reply lists the valid forms.
10. **Outcome.** Given a work item at code review of commit C, when the requester records feedback that is exactly `approve`, then the record shows outcome `approved` and `status.md` shows the next stage, verification. Given the same starting state, when the feedback is anything else, then the record shows outcome `changes requested` and `status.md` shows stage implementation. The same holds at verification (next stage: product review) and product review (next stage: ship).
11. **Verification report linked.** Given a verification report in the work item that names commit C, when the requester records verification feedback on C, then the record links the report and gives its `git hash-object` hash, and that hash matches the report file at the time of recording.
12. **[Proposed] Status additive.** Given `status.md` with existing evidence rows, history lines and an approval record, when feedback is recorded, then one evidence row and one history line are added, and every earlier row, line and approval record is unchanged.
13. **[Proposed] Scope of changes.** Given a Git repository with a clean working tree, when feedback is recorded, then `git status --porcelain` shows changes only under `docs/work-items/NNN/`, and no new commit, branch or tag exists.
14. **Commit required.** Given work item 002, when the requester runs the command with a gate and feedback but no commit, then no file in the work item is created or changed, and the reply says a commit is required.
15. **No report found.** Given no `report.md` under `verification/` names commit C, when the requester records verification feedback on C, then the record says `Report: unknown` and the feedback is still recorded.
16. **Capitalization of `approve`.** Given a work item at code review of commit C, when the feedback is `APPROVE` (or `Approve`), then the record shows outcome `approved`; when it is `approve, but rename the folder`, the outcome is `changes requested`.
17. **Every matching report linked.** Given two `report.md` files under `verification/` (for example `verification/report.md` and `verification/round-2/report.md`) that both name commit C, when the requester records verification feedback on C, then the record links both, each with its own `git hash-object` hash.
18. **Next actor.** Given a work item at code review, verification or product review, when feedback is recorded, then `status.md` shows the next actor from the decided rule: Claude after `approved` at code review or verification, the requester after `approved` at product review, and Claude after `changes requested` at any of the three gates.

## Open questions

5. **Minimum length of the typed commit.** The commit is the hash the requester types right after the gate name. Git accepts a hash shortened to as few as 4 characters, and many English words are spelled only with the letters a to f (`face`, `bead`, `added`, `decade`). If the requester forgets the commit and the feedback starts with such a word, that word could be taken for a commit and the feedback recorded against an unrelated one (see Example 5).
   - (a) 7 to 40 characters: words of 6 letters or fewer are refused; 7-letter hexadecimal words (such as `defaced`) are rare. The 7-character form is what `git log --oneline` shows.
   - (b) Any length Git accepts (4 to 40): shortest to type, but words like `face` or `decade` can match a commit.
   - (c) Only the full 40 characters: no word can be mistaken for a commit, but the requester has to copy the whole hash every time.
   [Proposed] (a), because it rules out nearly every word while still accepting the hash as `git log --oneline` shows it.
