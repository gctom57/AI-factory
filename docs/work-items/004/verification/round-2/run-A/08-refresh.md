# Step 8: Fixture work items 910-916 with today's real clock (in the clone only)

Fixtures are written by `08-make-fixtures.mjs` into the clone's `docs/work-items/` and copied to `run-A/08-fixtures/`. Today is 2026-11-28 (machine clock, checked below). Plan:

| id | stage | next actor starts with | last history | other |
|---|---|---|---|---|
| 910 | 7. Verification | `requester:` | 2026-11-25 (3 days) | |
| 911 | 4. Spec review | `requester:` | 2026-11-28 (today) | |
| 912 | 6. Code review | `Claude:` | 2026-11-27 (1 day) | |
| 913 | 5. Implementation | `Claude:` | 2026-11-28 | code-review feedback round 1 approved; verification feedback round 1 approved, round 2 changes requested (latest) |
| 914 | 10. Monitor | `requester.` | 2026-11-21 | `9. Ship` evidence row dated 2026-11-20 |
| 915 | 8. Product review | `Someone else:` | 2026-11-26 | |
| 916 | 3. Specification | `Claude:` | 2026-11-28 | first sentence ~200 characters with a 68-character code span |

Deviation: 913's verification feedback file has two rounds (1 approved, 2 changes requested), so "latest round is changes requested" is exercised against an earlier approved round. The long-next-step item is a seventh fixture (916), at 3. Specification with a Claude next actor, so it also changes the Specification station count and the With Claude count.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ date '+%Y-%m-%d %H:%M:%S %z'
2026-11-28 17:34:49 +0100
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node 08-make-fixtures.mjs
wrote 16 files under each of:
  C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\repo\docs\work-items
  C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\run-A\08-fixtures
910/spec-v1.md
910/status.md
911/spec-v1.md
911/status.md
912/spec-v1.md
912/status.md
913/spec-v1.md
913/feedback/code-review-ccccccc.md
913/feedback/verification-ccccccc.md
913/status.md
914/spec-v1.md
914/status.md
915/spec-v1.md
915/status.md
916/status.md
916/spec-v1.md
916 first sentence (with "Claude: "): 208 characters; without the "Claude: " prefix: 200; code span: 67 characters
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
?? docs/work-items/910/
?? docs/work-items/911/
?? docs/work-items/912/
?? docs/work-items/913/
?? docs/work-items/914/
?? docs/work-items/915/
?? docs/work-items/916/
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ cat docs/work-items/913/status.md; echo -----; cat docs/work-items/913/feedback/verification-ccccccc.md; echo -----; sed -n 1,6p docs/work-items/916/status.md
# 913 — Status

- **Title:** Fixture D: back in implementation after verification
- **Current stage:** 5. Implementation
- **Next actor:** Claude: fix the verification findings on `ccccccc`. Then commit the fix for code review.
- **Latest revision:** [spec-v1.md](spec-v1.md)

## Approval

| Field | Value |
|---|---|
| Approved file | `docs/work-items/913/spec-v1.md` |
| Content hash (`git hash-object`) | `0000000000000000000000000000000000000000` |
| Date | 2026-11-25 |
| Approved by | requester |
| Requester's words (verbatim) | `/spec 913 approve v1` |

The approval covers this exact content only. Any new revision returns the work item to stage 4 (spec review).

## Evidence

| Stage | Evidence | Date | Model | Workflow revision |
|---|---|---|---|---|
| 1. Intake | Fixture request | 2026-11-25 | n/a (requester) | n/a |
| 2. Triage | Fixture triage | 2026-11-25 | claude-opus-5-5 | b1b5c98 |
| 3. Specification | [spec-v1.md](spec-v1.md) | 2026-11-25 | claude-opus-5-5 | b1b5c98 |
| 4. Spec review | Approval of spec-v1 (see Approval) | 2026-11-25 | n/a (requester) | n/a |
| 5. Implementation | Commit `ccccccc` | 2026-11-25 | claude-opus-5-5 | b1b5c98 |
| 6. Code review | [feedback/code-review-ccccccc.md](feedback/code-review-ccccccc.md), round 1: commit `ccccccc`, approved | 2026-11-26 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification | [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md), round 1: commit `ccccccc`, approved | 2026-11-27 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |
| 7. Verification | [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md), round 2: commit `ccccccc`, changes requested | 2026-11-28 | n/a (requester); recorded by /gate, claude-opus-5-5 | b1b5c98 |

## History

- 2026-11-25: work item created; spec-v1 approved; implemented in `ccccccc`.
- 2026-11-26: code review of `ccccccc`, round 1: approved (recorded with /gate in [feedback/code-review-ccccccc.md](feedback/code-review-ccccccc.md)); stage 7. Verification.
- 2026-11-27: verification of `ccccccc`, round 1: approved (recorded with /gate in [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md)).
- 2026-11-28: verification of `ccccccc`, round 2: changes requested (recorded with /gate in [feedback/verification-ccccccc.md](feedback/verification-ccccccc.md)); stage 5. Implementation.
-----
# 913 — Verification of ccccccc

- **Work item:** 913 ([status](../status.md))
- **Gate:** verification
- **Commit:** `ccccccc000000000000000000000000000000000`

Every round of feedback on this commit at this gate is appended below. Earlier rounds are never edited. Don't amend, rebase or squash this commit away: this file links to it.

## Feedback (verbatim), 2026-11-27

- **Round:** 1
- **Outcome:** approved
- **Commit as typed:** `ccccccc`
- **Recorded by:** /gate, model claude-opus-5-5, workflow revision b1b5c98

> approve

## Feedback (verbatim), 2026-11-28

- **Round:** 2
- **Outcome:** changes requested
- **Commit as typed:** `ccccccc`
- **Recorded by:** /gate, model claude-opus-5-5, workflow revision b1b5c98

> fix the failing check first
-----
# 916 — Status

- **Title:** Fixture G: long next step
- **Current stage:** 3. Specification
- **Next actor:** Claude: regenerate the evidence index for the dashboard fixtures under `docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt` and compare it line by line with the previous index before drafting. Then wait for the requester.
- **Latest revision:** [spec-v1.md](spec-v1.md)
exit code: 0
```

## API after adding the fixtures

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s -o 08-api-raw.json -w '%{http_code}\n' http://127.0.0.1:8765/api/work-items
200
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node 04-table.mjs 08-api-raw.json 910,911,912,913,914,915,916
readAt: 2026-11-28 17:34; items in payload: 11 (001, 002, 003, 004, 910, 911, 912, 913, 914, 915, 916)

| id | stage | station | stationLabel | actor | nextStep | wait | shipped | history count |
|---|---|---|---|---|---|---|---|---|
| 910 | 7. Verification | verification | Verification | you | "read the verification report for `aaaaaaa`, then `/gate 910 verification aaaaaaa <decision>`" | {"days":3,"duration":"3 d","label":"waiting 3 d","late":true} | null | 4 |
| 911 | 4. Spec review | spec-review | Spec review | you | "review spec-v1, then `/spec 911 approve v1` or `/spec 911 <feedback>`" | {"days":0,"duration":"today","label":"waiting today","late":false} | null | 1 |
| 912 | 6. Code review | code-review | Code review | claude | "prepare the code-review summary for `bbbbbbb`" | {"days":1,"duration":"1 d","label":"for 1 d","late":false} | null | 2 |
| 913 | 5. Implementation | implementation | Implementation | claude | "fix the verification findings on `ccccccc`" | {"days":0,"duration":"today","label":"since today","late":false} | null | 4 |
| 914 | 10. Monitor | shipped | Shipped | you | "" | null | {"date":"2026-11-20","label":"Shipped 20 Nov"} | 3 |
| 915 | 8. Product review | product-review | Product review | other | "Someone else: run the product review in a fresh project." | {"days":2,"duration":"2 d","label":"for 2 d","late":false} | null | 2 |
| 916 | 3. Specification | specification | Specification | claude | "regenerate the evidence index for the dashboard fixtures under `docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt` and compare it line by line with the previous index before drafting" | {"days":0,"duration":"today","label":"since today","late":false} | null | 1 |

| id | gate | status | statusText | decisions (label outcome date round) |
|---|---|---|---|---|
| 910 | spec-review | passed | "Spec review: Passed, spec-v1 approved, 2026-11-22" | spec-v1 approved 2026-11-22 r=null |
| 910 | code-review | not-recorded | "Code review: Not recorded, no structured decision" |  |
| 910 | verification | in-progress | "Verification: In progress" |  |
| 910 | product-review | not-started | "Product review: Not started" |  |
| 911 | spec-review | in-progress | "Spec review: In progress" |  |
| 911 | code-review | not-started | "Code review: Not started" |  |
| 911 | verification | not-started | "Verification: Not started" |  |
| 911 | product-review | not-started | "Product review: Not started" |  |
| 912 | spec-review | passed | "Spec review: Passed, spec-v1 approved, 2026-11-26" | spec-v1 approved 2026-11-26 r=null |
| 912 | code-review | in-progress | "Code review: In progress" |  |
| 912 | verification | not-started | "Verification: Not started" |  |
| 912 | product-review | not-started | "Product review: Not started" |  |
| 913 | spec-review | passed | "Spec review: Passed, spec-v1 approved, 2026-11-25" | spec-v1 approved 2026-11-25 r=null |
| 913 | code-review | passed | "Code review: Passed, ccccccc approved, 2026-11-26" | ccccccc approved 2026-11-26 r=1 |
| 913 | verification | failed | "Verification: Failed, ccccccc changes requested, 2026-11-28" | ccccccc approved 2026-11-27 r=1; ccccccc changes requested 2026-11-28 r=2 |
| 913 | product-review | not-started | "Product review: Not started" |  |
| 914 | spec-review | passed | "Spec review: Passed, spec-v1 approved, 2026-11-15" | spec-v1 approved 2026-11-15 r=null |
| 914 | code-review | not-recorded | "Code review: Not recorded, no structured decision" |  |
| 914 | verification | not-recorded | "Verification: Not recorded, no structured decision" |  |
| 914 | product-review | not-recorded | "Product review: Not recorded, no structured decision" |  |
| 915 | spec-review | passed | "Spec review: Passed, spec-v1 approved, 2026-11-22" | spec-v1 approved 2026-11-22 r=null |
| 915 | code-review | not-recorded | "Code review: Not recorded, no structured decision" |  |
| 915 | verification | not-recorded | "Verification: Not recorded, no structured decision" |  |
| 915 | product-review | in-progress | "Product review: In progress" |  |
| 916 | spec-review | not-started | "Spec review: Not started" |  |
| 916 | code-review | not-started | "Code review: Not started" |  |
| 916 | verification | not-started | "Verification: Not started" |  |
| 916 | product-review | not-started | "Product review: Not started" |  |

| id | nextActor (full) |
|---|---|
| 910 | "requester: read the verification report for `aaaaaaa`, then `/gate 910 verification aaaaaaa <decision>`. The report is in verification/." |
| 911 | "requester: review spec-v1, then `/spec 911 approve v1` or `/spec 911 <feedback>`." |
| 912 | "Claude: prepare the code-review summary for `bbbbbbb`. Then hand it to the requester." |
| 913 | "Claude: fix the verification findings on `ccccccc`. Then commit the fix for code review." |
| 914 | "requester. Use it; report problems as new work items." |
| 915 | "Someone else: run the product review in a fresh project. The requester is informed." |
| 916 | "Claude: regenerate the evidence index for the dashboard fixtures under `docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt` and compare it line by line with the previous index before drafting. Then wait for the requester." |
exit code: 0
```

## Overview and 913's evidence page after the refresh (06-dom.mjs, 1366x900; JSON in 08-extract.json, dense text in 08-summary.txt)

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 06-dom.mjs 08-dom http://127.0.0.1:8765 / /work-items/913 && mv 08-dom-extract.json 08-extract.json && node 06-summary.mjs 08-extract.json > 08-summary.txt
chrome PID started by this script: 19844; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-5CDVjy
browser: Chrome/158.0.8127.88

== http://127.0.0.1:8765/  (DOM saved: 08-dom-overview.html, 32035 chars)
[... excerpt: lines 1-4 and the last 15 of 1099 lines; full output in 08-dom.log ...]
  "cardOrder": [
    "spec-review",
    "code-review",
    "verification",
    "product-review",
    "other-stages",
    "history"
  ]
}
events:
  REQUEST GET http://127.0.0.1:8765/work-items/913
  REQUEST GET http://127.0.0.1:8765/main-DYUWPLEL.js
  REQUEST GET http://127.0.0.1:8765/styles-G2DRDK7Y.css
  REQUEST GET http://127.0.0.1:8765/api/work-items
chrome PID 19844 still running after Browser.close: false
exit code: 0
```

## Long next-step row (916) layout at 1366, 800 and 390 px (08-layout.mjs; viewport height 1200)

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 08-layout.mjs http://127.0.0.1:8765/ 916 1366 800 390
chrome PID started by this script: 21580; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-o8icgI
browser: Chrome/158.0.8127.88

== width 1366px (viewport 1366x1200): http://127.0.0.1:8765/ row 916
{
  "innerWidth": 1366,
  "docScrollWidth": 1351,
  "docClientWidth": 1351,
  "rowDisplay": "table-row",
  "cellDisplay": "table-cell",
  "cellText": "Clauderegenerate the evidence index for the dashboard fixtures under docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt and compare it line by line with the previous index before draftingsince today",
  "cellTextHasEllipsisChar": false,
  "cell": {
    "scrollWidth": 260,
    "clientWidth": 260,
    "scrollHeight": 283,
    "clientHeight": 283,
    "rect": {
      "left": 477.6,
      "right": 737.1,
      "width": 259.5,
      "height": 284.1
    },
    "overflowX": "visible",
    "whiteSpace": "normal",
    "textOverflow": "clip"
  },
  "innerSpan": {
    "scrollWidth": 240,
    "clientWidth": 240,
    "rect": {
      "left": 487.6,
      "right": 727.1,
      "width": 239.5,
      "height": 261.1
    },
    "overflowX": "visible",
    "textOverflow": "clip",
    "whiteSpace": "normal"
  },
  "codes": [
    {
      "text": "docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt",
      "rect": {
        "left": 554.2,
        "right": 720.3,
        "width": 166.1,
        "height": 103
      },
      "lineBoxes": 5,
      "whiteSpace": "normal",
      "overflowWrap": "anywhere",
      "wordBreak": "normal",
      "textOverflow": "clip",
      "overflowX": "visible",
      "extendsPastCell": false
    }
  ],
  "elementsWithTextOverflowEllipsis": [],
  "elementsScrollClipped": []
}
viewport screenshot: 08-long-row-1366.png
row screenshot: 08-long-row-1366-row.png (clip {"x":24,"y":1164.53125,"width":1303,"height":284.09375})

== width 800px (viewport 800x1200): http://127.0.0.1:8765/ row 916
{
  "innerWidth": 800,
  "docScrollWidth": 785,
  "docClientWidth": 785,
  "rowDisplay": "grid",
  "cellDisplay": "block",
  "cellText": "Clauderegenerate the evidence index for the dashboard fixtures under docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt and compare it line by line with the previous index before draftingsince today",
  "cellTextHasEllipsisChar": false,
  "cell": {
    "scrollWidth": 334,
    "clientWidth": 334,
    "scrollHeight": 152,
    "clientHeight": 152,
    "rect": {
      "left": 39,
      "right": 372.5,
      "width": 333.5,
      "height": 152.3
    },
    "overflowX": "visible",
    "whiteSpace": "normal",
    "textOverflow": "clip"
  },
  "innerSpan": {
    "scrollWidth": 334,
    "clientWidth": 334,
    "rect": {
      "left": 39,
      "right": 372.5,
      "width": 333.5,
      "height": 152.3
    },
    "overflowX": "visible",
    "textOverflow": "clip",
    "whiteSpace": "normal"
  },
  "codes": [
    {
      "text": "docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt",
      "rect": {
        "left": 105.6,
        "right": 358.1,
        "width": 252.5,
        "height": 59.5
      },
      "lineBoxes": 3,
      "whiteSpace": "normal",
      "overflowWrap": "anywhere",
      "wordBreak": "normal",
      "textOverflow": "clip",
      "overflowX": "visible",
      "extendsPastCell": false
    }
  ],
  "elementsWithTextOverflowEllipsis": [],
  "elementsScrollClipped": []
}
viewport screenshot: 08-long-row-800.png
row screenshot: 08-long-row-800-row.png (clip {"x":24,"y":1425.28125,"width":363.5,"height":387.15625})

== width 390px (viewport 390x1200): http://127.0.0.1:8765/ row 916
{
  "innerWidth": 390,
  "docScrollWidth": 375,
  "docClientWidth": 375,
  "rowDisplay": "grid",
  "cellDisplay": "block",
  "cellText": "Clauderegenerate the evidence index for the dashboard fixtures under docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt and compare it line by line with the previous index before draftingsince today",
  "cellTextHasEllipsisChar": false,
  "cell": {
    "scrollWidth": 321,
    "clientWidth": 321,
    "scrollHeight": 152,
    "clientHeight": 152,
    "rect": {
      "left": 27,
      "right": 348,
      "width": 321,
      "height": 152.3
    },
    "overflowX": "visible",
    "whiteSpace": "normal",
    "textOverflow": "clip"
  },
  "innerSpan": {
    "scrollWidth": 321,
    "clientWidth": 321,
    "rect": {
      "left": 27,
      "right": 348,
      "width": 321,
      "height": 152.3
    },
    "overflowX": "visible",
    "textOverflow": "clip",
    "whiteSpace": "normal"
  },
  "codes": [
    {
      "text": "docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt",
      "rect": {
        "left": 93.6,
        "right": 346.1,
        "width": 252.5,
        "height": 59.5
      },
      "lineBoxes": 3,
      "whiteSpace": "normal",
      "overflowWrap": "anywhere",
      "wordBreak": "normal",
      "textOverflow": "clip",
      "overflowX": "visible",
      "extendsPastCell": false
    }
  ],
  "elementsWithTextOverflowEllipsis": [],
  "elementsScrollClipped": []
}
viewport screenshot: 08-long-row-390.png
row screenshot: 08-long-row-390-row.png (clip {"x":12,"y":2555.078125,"width":351,"height":387.15625})
chrome PID 21580 still running after Browser.close: false
[full output also saved in 08-layout.log]
exit code: 0
```

## Filtered overviews with the fixtures present (added for context: who=claude, who=you, stage=verification)

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 06-dom.mjs 08-domf http://127.0.0.1:8765 '/?who=claude' '/?who=you' '/?stage=verification' && mv 08-domf-extract.json 08-extract-filters.json
chrome PID started by this script: 21124; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-YkNY72
browser: Chrome/158.0.8127.88

[... excerpt: lines 1-3 and the last 15 of 796 lines; full output in 08-dom-filters.log ...]
      "evidence": {
        "text": "All evidence",
        "href": "/work-items/910"
      }
    }
  ],
  "noRowsMessage": null,
  "footnote": "Each status opens the evidence behind it. Not started: no evidence yet. Not recorded: evidence exists but no decision was recorded with /gate. Waits count whole days since the item's last history line; a wait on you turns amber from 2 days."
}
events:
  REQUEST GET http://127.0.0.1:8765/?stage=verification
  REQUEST GET http://127.0.0.1:8765/main-DYUWPLEL.js
  REQUEST GET http://127.0.0.1:8765/styles-G2DRDK7Y.css
  REQUEST GET http://127.0.0.1:8765/api/work-items
chrome PID 21124 still running after Browser.close: false
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ node -e 'for(const x of require("./08-extract-filters.json"))console.log(x.path, "rows:", x.rows.map(r=>r.id).join(","), "| filters:", x.filters.map(f=>f.text+"="+f.pressed).join("; "), "| pressed stations:", x.stations.filter(s=>s.pressed==="true").map(s=>s.label).join(",")||"none", "| clear:", x.clearFilters, "| no-rows:", x.noRowsMessage)'
/?who=claude rows: 912,913,916 | filters: All 11=false; Waiting on you 3=false; With Claude 3=true | pressed stations: none | clear: Clear filters | no-rows: null
/?who=you rows: 910,004,911 | filters: All 11=false; Waiting on you 3=true; With Claude 3=false | pressed stations: none | clear: Clear filters | no-rows: null
/?stage=verification rows: 910 | filters: All 11=true; Waiting on you 3=false; With Claude 3=false | pressed stations: Verification | clear: Clear filters | no-rows: null
exit code: 0
```

## Removal

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ rm -rf docs/work-items/910 docs/work-items/911 docs/work-items/912 docs/work-items/913 docs/work-items/914 docs/work-items/915 docs/work-items/916 && ls docs/work-items && git status --porcelain && echo "porcelain line count: $(git status --porcelain | wc -l)"
001
002
003
004
porcelain line count: 0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).workItems.map(w=>w.id).join(",")))'
001,002,003,004
exit code: 0
```

## Notes
- API (fixtures): 910 actor you, wait `waiting 3 d` late=true; 911 you, `waiting today` late=false; 912 claude, `for 1 d` late=false; 913 claude, `since today`; 914 shipped `Shipped 20 Nov` (date of the `9. Ship` row; the last history line is 2026-11-21); 915 actor other, nextStep `"Someone else: run the product review in a fresh project."` (prefix and trailing period kept), `for 2 d`; 916 claude, nextStep 200 characters, `since today`.
- Overview order with no filter: 910, 004, 911, 915, 912, 913, 916, 003, 002, 001, 914. (004 and 911 both wait "today"; 002 and 001 are both shipped 27 Nov.)
- Summary: "Waiting on you: 3 of 7 open items. Longest wait: 910 in Verification, 3 d." The "3 d" span has class `sf-wait is-late`; the 910 link goes to `/work-items/910#verification`.
- Stations: Specification 1 · Spec review 1 [1 on you] · Implementation 2 [1 on you] · Code review 1 · Verification 1 [1 on you] · Product review 1 · Ship 0 · Shipped 4 (sum 11 = items in payload). Filters: All 11 · Waiting on you 3 · With Claude 3 (before the fixtures: All 4 · Waiting on you 1 · With Claude 0).
- Wait labels and classes in the overview: 910 "waiting 3 d" `sf-wait is-late`; 004 and 911 "waiting today" `sf-wait`; 915 "for 2 d" `sf-wait`; 912 "for 1 d" `sf-wait`; 913 and 916 "since today" `sf-wait`.
- Badges: 910/004/911 "You" (`sf-who sf-who-you`, data-actor you); 915 "Other" (`sf-who`); 912/913/916 "Claude" (`sf-who`).
- 913 gates: Spec review passed, Code review passed (`ccccccc approved, 2026-11-26`), Verification failed (`ccccccc changes requested, 2026-11-28`), Product review not-started (a SPAN, no link). 912: Code review in-progress. 910: Code review not-recorded (it has a `6. Code review` evidence row without a feedback file).
- Long row (916) text, full: "regenerate the evidence index for the dashboard fixtures under docs/work-items/916/verification/run-A/outputs/rendered-pages/x.txt and compare it line by line with the previous index before drafting", no "…" character, no element with `text-overflow: ellipsis`, no scroll-clipped element in the cell. Cell scrollWidth/clientWidth: 1366 px 260/260 (table-cell); 800 px 334/334 (row display grid); 390 px 321/321 (grid). Code element: 1366 px width 166.1 in a 259.5 cell (5 line boxes); 800 px 252.5 in 333.5 (3); 390 px 252.5 in 321 (3); never extends past the cell; computed `white-space: normal`, `overflow-wrap: anywhere`, `word-break: normal` at all three widths. Document scrollWidth = clientWidth at all three widths (1351, 785, 375).
- With fixtures: `/?who=claude` lists 912, 913, 916; `/?who=you` lists 910, 004, 911; `/?stage=verification` lists 910 with Verification pressed.
- Slip: the `08-long-row-<w>-row.png` clipped row screenshots are offset (the clip rectangle was computed after `scrollIntoView`, and the captured area starts lower than the row), so they show part of the row and the rows below; the full-viewport `08-long-row-<w>.png` screenshots are correct.
- Fixtures 910-916 removed afterwards; `git status --porcelain` printed nothing and the API lists 001-004 only.
