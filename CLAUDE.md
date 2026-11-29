# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Working name: `claude-software-factory`.

## Git

- Default branch is `main`.
- Implementation branches: `feature/NNN-slug` for features, `fix/NNN-slug` for bug fixes, where `NNN` is the work item number (e.g. `feature/001-spec-command`). For a Jira work item, `NNN` is the Jira key (e.g. `feature/BVS-123-wifi-only`), and the branch lives in each affected project's repository, not in this one.

## Jira work items and the project registry

- `factory.config.json` (edited on the dashboard's Settings page) registers the requester's projects. They are separate Git repositories elsewhere on disk and are never committed here. The file also holds the Jira poller settings. Credentials stay in the environment (`JIRA_API_TOKEN`, `JIRA_EMAIL`).
- `docs/work-items/<KEY>/` holds the records of a Jira ticket. `jira.json` is the poller's per-ticket state: only the poller writes it. A `## Projects` table in `status.md` tracks branch, worktree, commit, PR and state per project.
- `tools/poller/` takes tickets in (`/spec <KEY> intake`), implements approved specs in worktrees, opens the PRs, and makes the only two Jira writes: the PR-links comment and the review transition. See `tools/poller/README.md`.
- Ask before creating a GitHub remote, choosing an account or organization, or publishing anything.
