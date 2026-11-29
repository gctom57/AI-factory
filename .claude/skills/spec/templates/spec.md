# NNN — Specification vK: <title>

- **Work item:** NNN ([idea](idea.md), [status](status.md))
- **Revision:** vK<for K > 1: ". Supersedes [spec-v(K-1).md](spec-v(K-1).md) after [review-v(K-1).md](review-v(K-1).md).">
- **Approval:** recorded only in [status.md](status.md). This file is never edited after creation, so it can't show whether it was approved.
- **Date:** <YYYY-MM-DD>
- **Model:** <model identifier | unknown>
- **Workflow revision:** <commit of the /spec skill files | unknown>

Labels used in this document:
- **[Decided]** means the requester stated it, and the source is cited.
- **[Proposed]** means it's a suggested default and needs the requester's review.

<For K > 1 only:>
## Changes from v(K-1)

1. <change>. Reason: <reason, citing review-v(K-1)>

<Jira and multi-project work items only. List the projects in the order their changes must land (first = implemented and opened as a PR first):>
## Projects affected

1. **[Proposed]** `<project ID>`: <evidence from the code or description, and what changes there>
2. **[Decided]** `<project ID>`: <evidence, e.g. "the ticket's Jira project key BVS maps to it in the registry"> *(source: request)*

**[Proposed]** Order: <why this order, e.g. "the shared library change must be released before the app uses it" | "only one project" | "independent changes; any order">.

## Intended user

<who, and what they are trying to do>

## Example input and output

### Example 1: <name>

**Input**
<concrete input>

**Output**
<concrete observable result>

## Scope

### In scope
1. <item>

### Out of scope
- <item>

## Decisions

- **[Decided]** <rule> *(source: request | review-vN)*

## Proposed defaults

- **[Proposed]** <default>. <reason>

## Acceptance criteria

1. **<short name>.** Given <state>, when <action>, then <observable result>.

## Open questions

1. **<topic>.** <question>
   - (a) <option>: <what it changes>
   - (b) <option>: <what it changes>
   [Proposed] <option>, because <reason>.

<If none remain: "None.">
