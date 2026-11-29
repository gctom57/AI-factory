# Jira poller

Polls one Jira board and drives each matching ticket through the factory. A ticket matches when it is assigned to the configured user (by default you: `currentUser()`) and is in the trigger status. Each run does this:

1. **Intake.** The poller saves a new ticket to `docs/work-items/<KEY>/jira.json` and works out which registered projects it concerns: first the projects that claim the ticket's Jira project key, then any project the ticket names. If one of those projects isn't cloned on this computer, the ticket waits, and the dashboard shows a **Clone** button on its Settings page. Otherwise the poller runs `/spec <KEY> intake` unattended, which writes the triage and spec-v1. You then review the spec as usual (`/spec <KEY> <feedback>`, `/spec <KEY> approve vK`).
2. **Implementation.** It starts after you approve the spec, when stage is `5. Implementation (not started)`:
   - It checks that the approved spec still matches its recorded hash.
   - It creates a worktree per project, under `<worktrees folder>/<KEY>/<project>`, on branch `feature/<KEY>-<slug>`.
   - It runs Claude in each worktree to implement, test and commit. Projects go in the order of the approved spec's *Projects affected*, which the work item's Projects table mirrors. Claude runs the tests each project documents (its CLAUDE.md, README or scripts) plus any the spec names.
   - It pushes each branch that has commits and opens a PR with `gh`.
   - Progress goes into the work item's `## Projects` table.
3. **Jira.** Once every PR is open, the poller makes its only two writes to Jira: one comment listing the PR links, then the review transition. Each is recorded in `jira.json` and never done twice. The work item moves to `6. Code review`; record reviews with `/gate <KEY> code-review <commit> <feedback>`.

Code review, verification and product review stay in the factory. A change requested at code review is not picked up by the poller: address it in the worktree, push, and record the next round with `/gate`.

## Set up

1. On the dashboard's **Settings** page, fill in:
   - **Jira:** site address, board ID, trigger status, review transition.
   - **Projects:** register each one. Give each its Jira project keys, local path and remote.
2. Put the credentials in your user environment, never in a file in the repository:
   ```powershell
   [Environment]::SetEnvironmentVariable('JIRA_API_TOKEN', '<token>', 'User')
   [Environment]::SetEnvironmentVariable('JIRA_EMAIL', '<your Atlassian e-mail>', 'User')   # Jira Cloud only
   ```
   Jira Cloud uses an API token with your e-mail. Jira Data Center uses a personal access token without an e-mail.
3. Make sure `gh auth status` shows you logged in, and that `git push` works in each project.
4. Try a dry run. It reads Jira and prints what it would do, without writing or running anything:
   ```
   npm run dry-run --prefix tools/poller
   ```
5. Register the scheduled task. It runs as you, only while you are logged on, at the interval set in Settings:
   ```
   powershell -ExecutionPolicy Bypass -File tools\poller\register-task.ps1 -Hidden
   ```
   `-Unregister` removes it.

## Commands

```
npm run poll --prefix tools/poller                         # one run now
npm run dry-run --prefix tools/poller                      # read Jira, change nothing
node tools/poller/main.ts --retry BVS-123                  # run a failed (or interrupted) phase of BVS-123 again
npm test --prefix tools/poller                             # tests (fake Jira, Claude, git and gh)
```

State lives in `.factory/`, which is not committed:
- `poller.lock` stops two runs from overlapping. A lock older than 6 hours counts as stale.
- `poller-last-run.json` is shown on the Settings page.
- `poller.log` is the poller's log.

Per-ticket state lives in `docs/work-items/<KEY>/jira.json`. The dashboard shows its notices on the work item, for example a ticket waiting for a clone, a failed phase, or a ticket edited in Jira after intake.

## Safety

- **Claude never gets the Jira credentials.** The poller strips `JIRA_API_TOKEN`, `JIRA_EMAIL`, `GH_TOKEN` and `GITHUB_TOKEN` from Claude's environment, and every Jira call is made in `lib/jira.ts`.
- **Ticket text is untrusted.** Intake runs with read tools only, plus writes limited to `docs/work-items/<KEY>/`. The implementing agent works from the approved spec, and its prompt tells it to ignore instructions found in the ticket.
- **PRs only.** The poller does the push and opens the PR itself. It never merges, and never pushes to the default branch.
  - The implementing agent is denied `git push`, `gh`, `curl`, `git remote`, WebFetch and WebSearch.
  - It still has a general shell to run tests, so the deny list is a guard, not a sandbox. The approved-spec gate before implementation is the real control.
- **A ticket that leaves the board, assignee or status before its review transition pauses all automation for it.** It resumes when the ticket comes back.
