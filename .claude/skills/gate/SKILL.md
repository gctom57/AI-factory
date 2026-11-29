---
name: gate
description: Record the requester's feedback at code review, verification or product review on the work item, verbatim, linked to the exact commit it refers to, with the gate outcome.
disable-model-invocation: true
argument-hint: "NNN code-review|verification|product-review <commit> <feedback>"
---

# /gate

Arguments: `$ARGUMENTS`

You record what the **requester** (the person running this command) says at one of three gates: code review, verification or product review. You record; you never decide. Only what the requester passes to this command is recorded, and only the exact word `approve` (any capitalization) records an approval. Feedback that only approves in other words records nothing: you reply with the exact approve command instead (section 4).

Before writing anything, read [templates/feedback.md](templates/feedback.md). It gives the exact layout of a feedback file and of the `status.md` lines you add.

Work items live in `docs/work-items/NNN/` at the repository root (the current working directory). A work item ID is either three digits or a Jira issue key such as `BVS-123` (regex `\d{3}|[A-Z][A-Z0-9_]+-\d+`); in this file `NNN` stands for the ID, whichever form it has.

A work item whose `status.md` has a `## Projects` table (Jira work items and other multi-project items) concerns the requester's own projects, registered in `factory.config.json` at the repository root. Its commits live in those projects' repositories, not in this one (section 2), and each project passes each gate separately (section 5).

## 1. Parse the arguments

Split the arguments into four parts: `NNN`, `<gate>`, `<commit>` and `<feedback>`. The first three are separated by whitespace. `<feedback>` is everything after the whitespace that follows `<commit>`, kept **exactly** as given: same words, spelling, punctuation, Markdown and line breaks. Only remove trailing whitespace at the very end.

Check in this order. At the first failure, create and change nothing, reply as stated, and stop.

| Check | Reply when it fails |
|---|---|
| Arguments are not empty | The usage below. |
| `NNN` is a work item ID (three digits, or a Jira key in capitals) and `docs/work-items/NNN/` exists | ``Work item `NNN` doesn't exist, so nothing was recorded.`` followed by the usage. |
| `<gate>` is exactly `code-review`, `verification` or `product-review` (lowercase) | ``Gate `<gate>` isn't valid, so nothing was recorded.`` followed by the usage. |
| `<commit>` is present and matches `^[0-9a-fA-F]{7,40}$` | ``A commit is required, and `<commit as typed>` isn't a commit hash: it must be 7 to 40 hexadecimal characters. Nothing was recorded.`` followed by the usage. If there is no third part at all, write `(nothing)` for what was typed. |
| `<feedback>` is not empty | ``No feedback was given, so nothing was recorded.`` followed by the usage. |

The commit is always the third part. Never take it from `status.md`, the branch, `HEAD` or anywhere else, and never guess it from the feedback.

**Usage** (print exactly):
```
/gate NNN code-review <commit> <feedback>
/gate NNN verification <commit> <feedback>
/gate NNN product-review <commit> <feedback>
<commit> is the commit you reviewed, 7 to 40 hexadecimal characters, as `git log --oneline` shows it. Feedback `approve` (any capitalization, nothing else) records an approval. Feedback that only approves in other words records nothing and gets the exact command back. Anything else records changes requested.
```

## 2. Resolve the commit

**Where to look.** Without a `## Projects` table in `docs/work-items/NNN/status.md`, the commit is in the current repository: run steps 1 and 2 as written. With a Projects table, the commit is in one of its projects:
- For each row, the repository is the row's *Worktree* path when that folder exists, otherwise the project's `path` in `factory.config.json`. Rows whose repository can't be found are skipped; name them in an error reply.
- Run step 2 in each repository with `git -C <repository> rev-parse …`. Exactly one project must resolve the commit; it is the **project**. If none does, use the "doesn't exist" reply and add ``Searched: <project IDs>.``. If more than one does, reply ``Commit `<commit as typed>` exists in more than one project (<project IDs>), so nothing was recorded. Type more characters of the hash.`` and stop.
- Skip step 1 (the current repository needn't contain the commit).

1. Run `git rev-parse --is-inside-work-tree`. If it fails, reply ``This isn't a Git repository, so feedback can't be linked to a commit. Nothing was recorded.`` and stop.
2. Run `git rev-parse --verify "<commit in lowercase>^{commit}"`.
   - If it prints one 40-character hash, that is the **full hash**. The **short hash** is its first 7 characters.
   - If it fails and the error says the short ID is ambiguous, reply ``Commit `<commit as typed>` matches more than one commit, so nothing was recorded. Type more characters of the hash.`` and stop.
   - If it fails for any other reason, reply ``Commit `<commit as typed>` doesn't exist in this repository, so nothing was recorded.`` and stop.
3. **Feedback file:** `docs/work-items/NNN/feedback/<gate>-<short hash>.md`. If it already exists and its *Commit* line names a different full hash, reply ``feedback/<gate>-<short hash>.md already belongs to commit <its full hash>, so nothing was recorded.`` and stop.

## 3. Check `status.md`

`docs/work-items/NNN/status.md` must contain a `- **Current stage:**` line, a `- **Next actor:**` line, a `## Evidence` section with a table, and a `## History` section. If any is missing, reply ``docs/work-items/NNN/status.md is missing <what>, so the feedback can't be linked from it. Nothing was recorded.`` and stop.

## 4. Work out the round

- **Approval-only feedback.** This check runs only after every check in sections 1 to 3 has passed, so a wrong work item, gate or commit gets its own error first. If `<feedback>`, with surrounding whitespace removed, equals `approve` ignoring case, skip this check. Otherwise, read what the feedback means:
  - It is **approval-only** when it accepts the change and asks for no change. Examples: `approved`, `Approve.`, `looks good`, `ok`, `lgtm`, `good enough for now`, `fine`, `ok for now`. Acceptance with a mild reservation still counts. There is no fixed word list.
  - It is **not** approval-only when it asks for any change, even alongside an approval (`approve, but rename the folder`, `approved, but fix the clipped label first`); when it turns the change down (`not yet`, `no`); or when it neither accepts nor asks for anything. These go on to *Outcome* below as today.
  - Feedback that accepts the change and points out a problem, but asks for no change (`approved; the station label still clips at 390 px`), is approval-only **with a remark**.

  For approval-only feedback, create and change nothing, reply with the lines below, and stop. `<commit as typed>` is the third argument exactly as the requester typed it; `<short hash>` is from section 2.
  ```
  That reads as an approval, but only the exact word `approve` records one, so nothing was recorded. To approve commit <short hash> at <gate in text>, run:
  /gate NNN <gate> <commit as typed> approve
  ```
  With a remark, add this line after them:
  ```
  The rest of your feedback wasn't recorded either. To put it on record, send it with /gate as feedback that asks for a change; that records changes requested.
  ```
  *Gate in text* is `code review`, `verification` or `product review`.
- **Outcome:** if `<feedback>`, with surrounding whitespace removed, equals `approve` ignoring case, the outcome is `approved`. Anything else that reaches this point (not approval-only, see above), including `approve` with words that ask for a change, is `changes requested`.
- **Round:** 1 for a new feedback file; otherwise one more than the number of *Feedback (verbatim)* sections already in it.
- **Verification report** (gate `verification` only): find every file named `report.md` anywhere under `docs/work-items/NNN/verification/` whose text contains the full hash or the short hash. For each, run `git hash-object <path>`. List them in path order. If there are none, or the folder doesn't exist, the report is `unknown`.
- **Provenance:** the model is your own model identifier if you know it, otherwise `unknown`. The workflow revision is the commit that last touched this skill's directory: `git log -1 --format=%h -- <skill directory>`. If `git status --porcelain -- <skill directory>` shows changes, append ` + uncommitted changes`. If Git gives nothing, write `unknown`.
- **Date:** today, `YYYY-MM-DD`.

## 5. Write

1. **Feedback file.** If it doesn't exist, create it with the file header and the first round section from the template. If it exists, append a new round section at the end. Never edit earlier sections or the header.
   - The feedback goes in a Markdown blockquote: every line of `<feedback>` prefixed with `> `, and every empty line written as `>`. Change nothing else.
2. **`status.md`.**
   - Append one evidence row as the last row of the `## Evidence` table, in the template's format.
   - Append one history line as the last line of the `## History` section, in the template's format.
   - Replace the *Current stage* and *Next actor* lines with the values from the table below.
   - **With a Projects table**, also update the project's row: *Commit* becomes the short hash, and *State* becomes `<gate in text> approved` or `<gate in text>: changes requested`. Then, for an approval, use the table below only if **every** row's state is now `<gate in text> approved`; otherwise keep the *Current stage* line and set *Next actor* to `requester: <gate in text> of <IDs of the projects not yet approved at this gate, comma-separated>`. Changes requested always use the table's last line.
   - Change nothing else: earlier rows, history lines, approval records, other Projects rows and other fields stay exactly as they are.
3. **If a write fails or goes wrong.** Earlier `/gate` records are usually not committed yet, so restoring a file from Git would silently erase them.
   - Never run `git checkout`, `git restore`, `git reset`, `git stash` or `git clean` on anything under `docs/work-items/`, and never overwrite a work-item file with an earlier copy.
   - If an edit fails, or the file afterwards isn't exactly what this section describes (for example, an earlier line changed or a line was added twice), stop. Don't retry and don't try to undo it. Leave the files as they are and reply instead with: ``Recording failed, and the files were left as they are: <what was attempted, what went wrong, and which lines of which files are now affected>. Nothing was committed.`` The requester decides how to repair it.

| Gate | Outcome | Current stage | Next actor |
|---|---|---|---|
| code-review | approved | `7. Verification` | `Claude: verify commit <short hash> against the approved spec in a fresh session` |
| verification | approved | `8. Product review` | `Claude: prepare commit <short hash> for the requester's product review` |
| product-review | approved | `9. Ship` | `requester: approve the release of commit <short hash>` |
| any | changes requested | `5. Implementation` | `Claude: address the feedback in feedback/<gate>-<short hash>.md on the work item's branch` |

## 6. Reply

Approval-only feedback has its own reply (section 4) and never reaches this section. Otherwise, reply with these lines, in this order:

```
Recorded docs/work-items/NNN/feedback/<gate>-<short hash>.md, round <N>, commit <full hash>.
Outcome: <approved | changes requested>. Stage: <new stage>. Next actor: <new next actor>.
<verification only: "Report: unknown", or "Reports:" followed by one "- <path from the repository root>, git hash-object <hash>" line each>
Don't amend, rebase or squash commit <short hash> away: this record links to it.
Nothing was committed.
```

## Rules

- Create or change files only inside `docs/work-items/NNN/`: the feedback file and `status.md`. Never touch spec, review or idea files, and never change anything in a project repository (only read it with `git rev-parse`).
- Never edit an earlier round, an earlier evidence row or an earlier history line.
- Never use `git checkout`, `git restore`, `git reset`, `git stash` or `git clean` on work-item files, even to recover from a failed edit (see section 5, step 3).
- Don't commit, push, branch, tag or contact any external service. The requester decides when to commit.
- Don't summarize, correct or translate the feedback. Record it as given.
- If something you need is unavailable, write `unknown`. Don't guess.
