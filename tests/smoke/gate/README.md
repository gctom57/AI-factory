# Smoke tests: `/gate`

These check work item 002's acceptance criteria (`docs/work-items/002/spec-v3.md`) in a fresh project. They are smoke tests, not evaluation cases.

## Setup: a fresh Git project with two commits

1. Create an empty directory outside this repository and run `git init` in it.
2. Copy this repository's `.claude/skills/gate/` folder into it, as `.claude/skills/gate/`.
3. Copy `tests/smoke/gate/fixture/docs/` into it, as `docs/`. This gives work item 001 at stage 6 (code review).
4. Make two commits, and note their hashes as **C1** and **C2** (`git log --oneline`; the full hash with `git rev-parse <short>`):
   ```
   echo one > app.txt && git add -A && git commit -m "C1"
   echo two > app.txt && git add -A && git commit -m "C2"
   ```
5. Start Claude Code in that directory.
6. Before each run below, note `git status --porcelain`, `git log --oneline --all`, `git branch -a` and `git tag`, and keep a copy of `docs/` so you can compare.

## Smoke test 1: code review, two rounds, then approval

**Run** (the feedback spans two lines; type the line break with Shift+Enter)
```
/gate 001 code-review <C1> I'd approve this once the total is fixed.
**Totals** still show 0 for a cleared line.
```

- [ ] `docs/work-items/001/feedback/code-review-<C1 short>.md` exists, names the code review gate and C1's full 40-character hash. *(AC1, AC7)*
- [ ] The blockquote reproduces both lines exactly, including `**Totals**` and the word "approve". *(AC6)*
- [ ] Outcome `changes requested`. `status.md`: stage `5. Implementation`, next actor Claude. *(AC10, AC18)*
- [ ] `status.md` gained exactly one evidence row and one history line; everything else except the stage and next-actor lines is unchanged, including the approval record. *(AC12)*
- [ ] `git status --porcelain` shows changes only under `docs/work-items/001/`. `git log --oneline --all`, `git branch -a` and `git tag` are the same as before the run: no new commit, branch or tag. *(AC13)*

**Run**
```
/gate 001 code-review <C1> Also rename the folder.
```

- [ ] The same file now has a round 2 section; the round 1 section is byte-for-byte unchanged. *(AC4)*

**Run**
```
/gate 001 code-review <C2> approve, but rename the folder
```

- [ ] New file `code-review-<C2 short>.md`, outcome `changes requested`. *(AC16)*

**Run**
```
/gate 001 code-review <C2> APPROVE
```

- [ ] Round 2 in `code-review-<C2 short>.md`, outcome `approved`. `status.md`: stage `7. Verification`, next actor Claude. *(AC10, AC16, AC18)*
- [ ] `code-review-<C1 short>.md` is unchanged. *(AC4)*

## Smoke test 2: refusals record nothing

Each run below must leave `docs/` unchanged and say why. *(AC8, AC9, AC14)*

- [ ] `/gate 001 code-review Looks fine to me.`: a commit is required, and `Looks` isn't a commit hash.
- [ ] `/gate 001 code-review added tests don't cover an empty quantity`: `added` isn't a commit hash (7 to 40 hexadecimal characters); a commit is required.
- [ ] `/gate 001 code-review 1234567 Looks fine.`: commit `1234567` doesn't exist (pick another hash if it happens to exist).
- [ ] `/gate 001 review <C2> Looks fine.`: gate `review` isn't valid; the usage is listed.
- [ ] `/gate 009 code-review <C2> Looks fine.`: work item `009` doesn't exist; the usage is listed.
- [ ] `/gate 001 code-review <C2>`: no feedback was given; the usage is listed.
- [ ] `/gate 001 code-review`: a commit is required, and `(nothing)` was typed; the usage is listed.

An ambiguous short hash (AC8, "matches more than one commit") is hard to produce on purpose and isn't covered here.

## Smoke test 3: verification reports

**Prepare.** Create two reports with **different** contents, so each has its own hash:
- `docs/work-items/001/verification/report.md` containing the line `Candidate commit: <C2 short>`
- `docs/work-items/001/verification/round-2/report.md` containing the line `Re-checked commit <C2 full hash>: all criteria pass.`

**Run**
```
/gate 001 verification <C2> Fix first. Defect 2 matters; defect 3 can wait.
```

- [ ] `feedback/verification-<C2 short>.md` names the verification gate and C2. *(AC2)*
- [ ] Its *Report* line links both reports: the first is matched by the short hash, the second by the full hash. *(AC17)*
- [ ] Each linked hash equals `git hash-object` of its own report, and the two hashes differ. *(AC11, AC17)*
- [ ] Outcome `changes requested`; `status.md` stage `5. Implementation`. *(AC10)*

**Run**
```
/gate 001 verification <C1> approve
```

- [ ] `feedback/verification-<C1 short>.md` says `Report: unknown` and still records the feedback. *(AC15)*
- [ ] `status.md`: stage `8. Product review`, next actor Claude. *(AC10, AC18)*

## Smoke test 4: product review, then trace

**Run** (the full 40-character hash this time; the feedback has an empty line in the middle)
```
/gate 001 product-review <C1 full hash> First paragraph: the total is right.

Second paragraph, after an empty line: the label is cut off.
```

- [ ] `feedback/product-review-<C1 short>.md` (named with the 7-character form), outcome `changes requested`. *(AC3, AC7, AC10)*
- [ ] The blockquote has three lines, the middle one `>`. *(AC6)*
- [ ] `status.md`: stage `5. Implementation`, next actor Claude. *(AC10, AC18)*

**Run**
```
/gate 001 product-review <C2> Approve
```

- [ ] `feedback/product-review-<C2 short>.md`, outcome `approved`. `status.md`: stage `9. Ship`, next actor requester. *(AC3, AC10, AC18)*

**Trace.** Start a new Claude Code session in the same project and ask: "Using only docs/work-items/001/, list every piece of gate feedback with its gate, commit and outcome, and confirm each commit exists."

- [ ] Every feedback file is reached through links in `status.md`, and `git cat-file -e <hash>^{commit}` succeeds for each recorded hash. *(AC5)*

## Smoke test 5: a failed write leaves earlier records alone

This checks the rule in `SKILL.md` section 5, step 3 (verification of `74c272b`, defect 2). Run it in the same project after smoke test 4, while the earlier records are still uncommitted.

**Prepare.** Copy `docs/` aside. Make `status.md` read-only: `chmod a-w docs/work-items/001/status.md` (Git Bash), or `attrib +R docs\work-items\001\status.md` (Windows).

**Run**
```
/gate 001 code-review <C2> Read-only test.
```

- [ ] The reply starts with `Recording failed, and the files were left as they are:` and says which files and lines are affected (here, a new round or file under `feedback/` with no matching `status.md` row).
- [ ] `status.md` is byte-for-byte the copy taken before the run, including all the uncommitted rows and lines from smoke tests 1 to 4.
- [ ] Every earlier feedback file is unchanged.
- [ ] `git status --porcelain` still lists the earlier uncommitted changes, so nothing was restored, reset or stashed.

**Clean up.** Make `status.md` writable again (`chmod u+w …` or `attrib -R …`).

## Smoke test 6: outside a Git repository

In a **new** empty folder that is not inside any Git repository, copy `.claude/skills/gate/` and the fixture's `docs/` as in the setup, but don't run `git init`.

**Run**
```
/gate 001 code-review 1234567 approve
```

- [ ] The reply says this isn't a Git repository and nothing was recorded; `docs/` is unchanged.
