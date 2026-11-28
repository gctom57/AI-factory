# Setup for run-A

Base: /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/899e4af9-6a36-4be6-8662-46856b9bf1a9/scratchpad/verify-005
Candidate clone: $BASE/clone, detached at ed817451f9044152fb90fb64de2977428306b417 (`git log --oneline -1`: `ed81745 Work item 005: /gate replies with the approve command for approval-only feedback`).

## Commands (Git Bash)

```sh
mkdir -p $BASE/project $BASE/run-A $BASE/tools
cd $BASE/project && git init && git config user.name smoke && git config user.email smoke@example.invalid
mkdir -p .claude/skills && cp -r $BASE/clone/.claude/skills/gate .claude/skills/gate && cp -r $BASE/clone/tests/smoke/gate/fixture/docs ./docs
echo one > app.txt && git add -A && git commit -m C1 && echo two > app.txt && git add -A && git commit -m C2
```

Snapshots are produced by `$BASE/tools/snap.sh <step-dir>` (outside the project).

## Hashes

- C1: `eaca20d` / `eaca20d140c45140d75c8f4664e94be08c18a4c9`
- C2: `404e30a` / `404e30a4738aec62898025a89813f45a2c0510db`

## Environment and deviations

- git version 2.45.1.windows.1; default branch created by `git init` is `master`.
- Global `core.autocrlf=true`. The clone's working-tree files (SKILL.md, templates/feedback.md, fixture status.md) are CRLF, so the copies in the project are CRLF in the working tree (stored LF in the commits). `git add` warned "LF will be replaced by CRLF" for app.txt.
- C1 contains .claude/skills/gate/, docs/work-items/001/status.md and app.txt (the setup's `git add -A` committed the copied skill and fixture along with app.txt). C2 only changes app.txt.
- `git rev-parse --verify "1234567^{commit}"` fails ("fatal: Needed a single revision"), so step 12 uses 1234567 as written.
- Files were written with Claude Code's Write/Edit tools. Edits to status.md kept its CRLF line endings; the newly created feedback files were written with LF line endings (`file` reports "UTF-8 text" without CRLF). `git hash-object` normalizes per core.autocrlf.
- No commits, branches or tags were created in the project after C2; H:\dev\AI-factory and $BASE/clone were not modified.
