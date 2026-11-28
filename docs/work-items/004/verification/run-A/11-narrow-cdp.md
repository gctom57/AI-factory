# Step 11: Narrow layout via CDP (independent of check-ui.ts)

Script: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/cdp.mjs` (copy: `11-cdp.mjs` in run-A), written for this run, outside the clone. Mode `narrow` launches its own headless Chrome (throwaway profile, `--remote-debugging-port=0`), connects to the page target, sends `Emulation.setDeviceMetricsOverride {width:390,height:844,deviceScaleFactor:1,mobile:false}` once, then for each URL navigates, waits until `document.readyState==='complete'` and an app element (main/.page/article/table inside app-root) exists (polling up to 10 s) plus 1.5 s, evaluates the metrics, and saves `Page.captureScreenshot` (viewport only) as `11-narrow-*.png`. It also lists up to 10 elements whose right edge passes the document clientWidth and that are not inside `.table-frame`. Chrome is closed with `Browser.close`.

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/cdp.mjs narrow /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A http://127.0.0.1:8765/ http://127.0.0.1:8765/work-items/002 http://127.0.0.1:8765/view/002/status.md
chrome PID started by this script: 8372; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\chrome-prof\cdp-vPmcLw
browser: Chrome/158.0.8127.88
Emulation.setDeviceMetricsOverride {width:390,height:844,deviceScaleFactor:1,mobile:false}

== http://127.0.0.1:8765/
{
  "innerWidth": 390,
  "docScrollWidth": 390,
  "docClientWidth": 390,
  "bodyScrollWidth": 390,
  "tableFrame": {
    "scrollWidth": 1259,
    "clientWidth": 364,
    "overflowX": "auto"
  },
  "elementsExtendingPastViewportOutsideTableFrame": []
}
screenshot: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\11-narrow-overview.png
events:
  REQUEST GET http://127.0.0.1:8765/
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/api/work-items
  REQUEST GET http://127.0.0.1:8765/favicon.ico

== http://127.0.0.1:8765/work-items/002
{
  "innerWidth": 390,
  "docScrollWidth": 375,
  "docClientWidth": 375,
  "bodyScrollWidth": 375,
  "tableFrame": {
    "scrollWidth": 717,
    "clientWidth": 334,
    "overflowX": "auto"
  },
  "elementsExtendingPastViewportOutsideTableFrame": []
}
screenshot: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\11-narrow-work-items-002.png
events:
  REQUEST GET http://127.0.0.1:8765/work-items/002
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/api/work-items

== http://127.0.0.1:8765/view/002/status.md
{
  "innerWidth": 390,
  "docScrollWidth": 375,
  "docClientWidth": 375,
  "bodyScrollWidth": 375,
  "tableFrame": null,
  "elementsExtendingPastViewportOutsideTableFrame": [
    "table right=618",
    "thead right=617",
    "tr right=617",
    "th right=400",
    "th right=505",
    "th right=617",
    "tbody right=617",
    "tr right=617",
    "td right=400",
    "td right=505"
  ]
}
screenshot: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\11-narrow-view-002-status-md.png
events:
  REQUEST GET http://127.0.0.1:8765/view/002/status.md
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/files/002/status.md

chrome PID 8372 still running after Browser.close: false
exit code: 0
```

## Follow-up on /view/002/status.md

The first run listed a markdown `table` whose right edge (618) passes the viewport while the document scrollWidth equals clientWidth. The script was extended with an optional `EXTRA_EXPR` evaluation (the copy `11-cdp.mjs` is the extended version; the narrow screenshot for status.md is overwritten by this second run with the same settings) and re-run for that page to record the tables' computed display/overflow and their scroll sizes.

```
$ EXTRA_EXPR='[...document.querySelectorAll(".markdown-body table")].map(t => ({display: getComputedStyle(t).display, overflowX: getComputedStyle(t).overflowX, scrollWidth: t.scrollWidth, clientWidth: t.clientWidth, parent: t.parentElement.tagName + "." + t.parentElement.className, parentOverflowX: getComputedStyle(t.parentElement).overflowX, parentClientWidth: t.parentElement.clientWidth}))' node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/cdp.mjs narrow /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A http://127.0.0.1:8765/view/002/status.md
chrome PID started by this script: 30588; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\chrome-prof\cdp-2ZftwG
browser: Chrome/158.0.8127.88
Emulation.setDeviceMetricsOverride {width:390,height:844,deviceScaleFactor:1,mobile:false}

== http://127.0.0.1:8765/view/002/status.md
{
  "innerWidth": 390,
  "docScrollWidth": 375,
  "docClientWidth": 375,
  "bodyScrollWidth": 375,
  "tableFrame": null,
  "elementsExtendingPastViewportOutsideTableFrame": [
    "table right=618",
    "thead right=617",
    "tr right=617",
    "th right=400",
    "th right=505",
    "th right=617",
    "tbody right=617",
    "tr right=617",
    "td right=400",
    "td right=505"
  ]
}
EXTRA_EXPR result: [
  {
    "display": "table",
    "overflowX": "visible",
    "scrollWidth": 351,
    "clientWidth": 351,
    "parent": "DIV.md-table",
    "parentOverflowX": "auto",
    "parentClientWidth": 351
  },
  {
    "display": "table",
    "overflowX": "visible",
    "scrollWidth": 605,
    "clientWidth": 606,
    "parent": "DIV.md-table",
    "parentOverflowX": "auto",
    "parentClientWidth": 351
  }
]
screenshot: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\11-narrow-view-002-status-md.png
events:
  REQUEST GET http://127.0.0.1:8765/view/002/status.md
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/files/002/status.md
  REQUEST GET http://127.0.0.1:8765/favicon.ico

chrome PID 30588 still running after Browser.close: false
exit code: 0
```

## What the 390-wide CDP screenshots show (viewed with the Read tool; viewport only, 390x844)

- `11-narrow-overview.png`: header "Work items" and "Read at 2026-11-28 13:53" on one row; "Overview" heading; the table sits in a bordered frame showing columns #, Title, Stage and the edge of Next actor, with a horizontal scrollbar at the bottom of the frame; the page itself has no horizontal scrollbar. Below the frame is empty space.
- `11-narrow-work-items-002.png`: header; breadcrumb; title wrapping over three lines; facts with Next actor text wrapping in the right column; Review decisions chips each on one line (amber for changes requested, green for approved) with "(round 1)" beside them. A vertical page scrollbar is at the right (15 px, which is why clientWidth is 375). No horizontal scrollbar visible in this viewport (the Evidence table frame is below the fold).
- `11-narrow-view-002-status-md.png`: header; breadcrumb "Work items › 002 › status.md" with "Raw" at the right; rendered status: H1 "002 — Status" and a bulleted list with bold labels and inline code wrapping inside the column (e.g. `feature/002-` / `gate-feedback` broken across two lines, `H:\dev\gate-` / `product-review-002\` across two lines). The tables are below the fold, so their scroll frames are not in this screenshot. Vertical page scrollbar at the right.
