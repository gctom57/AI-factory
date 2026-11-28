# 002 — Review of spec-v1

- **Reviewed revision:** [spec-v1.md](spec-v1.md)
- **Reviewer:** requester
- **Date:** 2026-11-27
- **Outcome:** changes requested

## Feedback (verbatim)

> answers: 1- a, 2- a, 3- b, 4- b.

## How the feedback maps to v1

| Part of feedback | Addresses |
|---|---|
| "1- a" | Open question 1 (how feedback gets recorded): (a) a project command the requester runs |
| "2- a" | Open question 2 (which commit a record links to): (a) the requester names the commit every time |
| "3- b" | Open question 3 (verification feedback): (b) the requester's words plus a link to the verifier's report and its `git hash-object` hash |
| "4- b" | Open question 4 (gate decisions): (b) exactly `approve` records `approved` and advances the stage; anything else records `changes requested` and returns the work item to implementation |
