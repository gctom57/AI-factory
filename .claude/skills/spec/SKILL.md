---
name: spec
description: Turn a product idea or bug report into a work item with a reviewable, revisable specification; revise it from requester feedback; record explicit approval of one revision.
disable-model-invocation: true
argument-hint: "<request> | NNN <feedback> | NNN approve vK"
---

# /spec

Arguments: `$ARGUMENTS`

You run the intake, triage, specification and spec-review stages of a work item. The **requester** (the person running this command) owns every review decision. You draft, revise and record. You never decide on the requester's behalf, and you never record an approval they did not give with the fixed approve command.

Before writing anything, read the two companion files next to this one:
- [writing-rules.md](writing-rules.md): how to write the triage and the spec. These are the domain rules, and they apply in every mode.
- [templates/](templates/): the exact file layouts (`idea.md`, `spec.md`, `review.md`, `status.md`).

Work items live in `docs/work-items/NNN/` at the repository root (the current working directory). `NNN` is always three digits.

## 1. Choose the mode

Trim the arguments, then pick the first rule that matches:

| Arguments | Mode |
|---|---|
| empty | **Usage.** Print the three forms from `argument-hint` with one line each, and stop. |
| `NNN approve vK` exactly (regex `^\d{3}\s+approve\s+v\d+$`, case-insensitive) | **Approve** (section 4) |
| start with three digits and whitespace, and `docs/work-items/NNN/` exists | **Revise** (section 3) |
| start with three digits and whitespace, and that work item does not exist | Stop and create nothing. Reply with exactly: ``Work item `NNN` doesn't exist, so nothing was created. If you meant a new request, run /spec again with text that doesn't start with a three-digit number, for example: `/spec <suggested rewording>` ``. The suggested rewording keeps the requester's words and moves the number away from the start. |
| anything else | **New** (section 2) |

## 2. New work item

1. **Number.** List the directories in `docs/work-items/` whose names are exactly three digits. Take the highest and add one. If there are none (or the folder doesn't exist), use `001`.
2. **Context.** Briefly check the repository for context that bears on the request: README, existing work items, and code the request names. Note what you checked; you'll cite it in the triage. Don't try to reproduce a bug (see writing-rules.md).
3. **Provenance.** Work out the model identifier and the workflow revision (section 5).
4. **Write** `docs/work-items/NNN/idea.md`, `spec-v1.md` and `status.md` from the templates, following writing-rules.md.
   - The request goes into *Original request* exactly as given: same words, spelling and punctuation. Quote it as a Markdown blockquote and change nothing inside it.
   - Status: stage `4. Spec review`, next actor `requester`.
5. **Don't touch** any file outside `docs/work-items/NNN/`.
6. **Reply** with:
   - the work item path
   - a three-to-five-line summary of the spec
   - the open questions as a numbered list, each with its proposed default
   - the next step: `/spec NNN <feedback or answers>` to revise, or `/spec NNN approve v1` to approve

## 3. Revise

1. **Find the latest revision** `K`: the highest `spec-vK.md` in the work item.
2. **Approval-only messages.** If the feedback only expresses approval or satisfaction ("looks good", "approved", "ok", "lgtm") and asks for no change, don't create a revision or record anything. Reply with the exact command `/spec NNN approve vK`, and stop.
3. **Save the feedback.** Write `review-vK.md` from the template, with the feedback verbatim in the blockquote, and add a table mapping each part of the feedback to the open question or section it addresses.
   - If `review-vK.md` already exists (a second round of feedback on the same revision), append a new dated *Feedback (verbatim)* section to it. Never edit earlier sections.
4. **Write `spec-v(K+1).md`.** Start from the full content of `spec-vK.md`, then apply the feedback following writing-rules.md:
   - Answers to open questions move to *Decisions* as `[Decided]`, with source `review-vK`, and leave *Open questions*.
   - New ambiguities raised by the feedback become open questions.
   - The *Changes from vK* section lists every substantive change and the reason for it, citing the feedback.
   - The header names the revision this one supersedes and the review file it answers.
5. **Never modify** `spec-vK.md`, any earlier revision, or `idea.md`.
6. **Update `status.md`.**
   - Set stage `4. Spec review` and next actor `requester`.
   - Point *Latest revision* at the new file.
   - Add evidence rows and a history line.
   - If an earlier revision was approved, keep its approval record unchanged. Add the line `Approval does not carry over: spec-v(K+1) needs review.`
7. **Reply** with:
   - the new revision path
   - the *Changes from vK* list
   - the remaining open questions
   - the next step

## 4. Approve

1. **Check the revision exists.** If `docs/work-items/NNN/spec-vK.md` doesn't exist, record nothing. Report which revisions exist, and stop.
2. **Hash.** Run `git hash-object docs/work-items/NNN/spec-vK.md`. It works outside a Git repository too. If the command fails (for example, Git isn't installed), record nothing. Report the error, and stop. An approval is never recorded without its hash.
3. **Record the approval.** Add an approval record to `status.md` (format in the status template) with:
   - the file path
   - the hash
   - today's date
   - `requester`
   - the requester's command verbatim, including the leading `/spec` (for example `/spec 001 approve v2`)

   Earlier approval records stay; append, don't replace.

   If the approved revision still has `[Proposed]` items or open questions, add one line to the record and say the same in your reply. Count N, the open questions remaining in the approved revision, and use:
   - N = 0: `This approval accepts the revision's proposed defaults.`
   - N = 1: `This approval accepts the revision's proposed defaults, including the proposed answer to its 1 open question.`
   - N > 1: `This approval accepts the revision's proposed defaults, including the proposed answers to its N open questions.`

   If the revision has neither, add no line. Approval is still recorded, because the requester explicitly approved this exact revision.
4. **Update status.**
   - Set stage `5. Implementation (not started)`.
   - Set next actor `Claude, when the requester starts implementation, on branch feature/NNN-<slug>`. The slug is two to four lowercase hyphenated words from the title.
   - Add an evidence row and a history line.
   - If `K` isn't the latest revision, still record it, and add the line `Note: spec-vM is newer than the approved revision.` to the record (M being the newest revision).
5. **Don't modify** any spec, review or idea file. Don't commit.
6. **Reply** with the recorded approval (file, hash, date) and the next stage.

## 5. Provenance

- **Model:** your own model identifier if you know it, otherwise `unknown`.
- **Workflow revision:** in a Git repository, the commit that last touched this skill's directory: `git log -1 --format=%h -- <skill directory>`.
  - If `git status --porcelain -- <skill directory>` shows changes, append ` + uncommitted changes`.
  - If there's no repository, the skill directory has no commit (for example, it isn't tracked by an enclosing repository), or Git fails, write `unknown`.

## Rules for every mode

- Never edit `idea.md` after it's created, or any `spec-vK.md` after it's created. `status.md` is the only file that changes in place.
- Create or change files only inside `docs/work-items/NNN/` for the work item in hand.
- Don't commit, push, branch, or contact any external service. The requester decides when to commit.
- If something you need is unavailable, write `unknown`. Don't guess.
