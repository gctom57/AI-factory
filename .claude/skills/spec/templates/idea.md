# NNN — Idea

- **Type:** <product idea | bug report>
- **Submitted:** <YYYY-MM-DD>
- **Submitted by:** requester
<Jira intake only, three more lines:>
- **Jira ticket:** [<KEY>](<url>), created <created>, reported by <reporter | unknown>
- **Snapshot:** ticket as last updated in Jira at <snapshotUpdated>, saved by the Jira poller in [jira.json](jira.json)
- **Projects resolved by the poller:** <project IDs from jira.json, comma-separated | none>

## Original request

> <request, exactly as given>

<Jira intake: the summary and the description, each quoted exactly as in jira.json:>
> **<summary>**
>
> <description, line by line; empty lines written as `>`>

The quoted text above is the original request and must not be edited. Corrections and clarifications go into later files.

## Triage

**Context checked.** <what was checked in the repository, and what was found, or "nothing relevant">

**Reproduction.** <bug report: "Reported steps:" with the requester's own steps, or "Reported steps: none given". Optionally "Steps inferred from the request (not reported):". Then "Reproduction: not attempted". Product idea: "not applicable".>

### User problem

<who is affected and what goes wrong for them today>

### Smallest demonstrable outcome

<the least that would show the problem solved>

### Decisions that affect this outcome

Each one is detailed as an open question in [spec-v1.md](spec-v1.md#open-questions).

1. <decision>: <one line>
