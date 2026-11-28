# Step 6: Rendered DOM

Chrome: `/c/Program Files (x86)/Google/Chrome/Application/chrome.exe`. Deviation from the brief's command line: `--user-data-dir` pointing to a throwaway profile under `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof/` was added to every Chrome run, so headless Chrome never touches the requester's own running profile. stderr of each run is saved next to the DOM as `.stderr.txt`.

(`06-dom-overview.html` was first produced by a trial run with the same command; it is regenerated below.)

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/ > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-overview.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-overview.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-overview.html
71629
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/work-items/001 > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-001.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-001.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-001.html
67353
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/work-items/002 > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html
77306
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/002/verification/round-2/report.md > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html
34100
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/001/idea.md > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-001-idea.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-001-idea.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-001-idea.html
15802
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/002/status.md > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.html
27526
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/003/verification/run-A/02-test.log > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html
19448
exit code: 0
```


## Extractions

Tool: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs` (throwaway, regex-based, outside the clone; it matches start tags and walks to the matching end tag by counting same-name tags; "text" strips tags and decodes HTML entities; "article" means the first `<article` whose tag contains `markdown-body`, else the first `<article`). Its source is saved as `06-domtool.mjs` in run-A.

### href values on /, /work-items/001, /work-items/002 (document order of first occurrence, with counts)

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs hrefs /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-overview.html
total href attributes: 26; distinct: 21
  2  /
  1  favicon.ico
  2  styles-3AN7ZIAV.css
  1  /work-items/001
  4  /view/001/status.md
  1  /work-items/001#evidence
  1  /work-items/002
  1  /view/002/status.md
  1  /view/002/feedback/code-review-b1b5c98.md
  1  /view/002/feedback/verification-b1b5c98.md
  1  /view/002/feedback/product-review-b1b5c98.md
  1  /work-items/002#evidence
  1  /work-items/003
  1  /view/003/status.md
  1  /view/003/feedback/code-review-9e5fa9a.md
  1  /view/003/feedback/verification-9e5fa9a.md
  1  /view/003/feedback/product-review-9e5fa9a.md
  1  /work-items/003#evidence
  1  /work-items/004
  1  /view/004/status.md
  1  /work-items/004#evidence
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs hrefs /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-001.html
total href attributes: 20; distinct: 12
  3  /
  1  favicon.ico
  2  styles-3AN7ZIAV.css
  5  /view/001/status.md
  2  /view/001/review-v1.md
  1  /view/001/idea.md#original-request
  1  /view/001/idea.md#triage
  1  /view/001/spec-v1.md
  1  /view/001/spec-v2.md
  1  /view/001/verification/report.md
  1  /view/001/verification/round-2/report.md
  1  /view/001/product-review/README.md
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs hrefs /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html
total href attributes: 33; distinct: 22
  3  /
  1  favicon.ico
  2  styles-3AN7ZIAV.css
  2  /view/002/status.md
  2  /view/002/review-v1.md
  2  /view/002/review-v2.md
  2  /view/002/feedback/code-review-74c272b.md
  2  /view/002/feedback/code-review-b1b5c98.md
  2  /view/002/feedback/verification-74c272b.md
  2  /view/002/feedback/verification-b1b5c98.md
  2  /view/002/feedback/product-review-b1b5c98.md
  1  /view/002/idea.md#original-request
  1  /view/002/idea.md#triage
  1  /view/002/spec-v1.md
  1  /view/002/spec-v2.md
  1  /view/002/spec-v3.md
  1  /view/002/verification/report.md
  1  /view/002/verification/run-A/replies.md
  1  /view/002/verification/run-B/replies.md
  1  /view/002/verification/trace/answer.md
  1  /view/002/verification/round-2/report.md
  1  /view/002/verification/round-2/run-C/replies.md
exit code: 0
```

### data-tone elements on / and /work-items/002

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs tones /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-overview.html
<mat-chip> data-tone="approved"  text: "spec-v2 approved, 2026-11-27"
<mat-chip> data-tone="neutral"  text: "not in a structured record"
<mat-chip> data-tone="neutral"  text: "not in a structured record"
<mat-chip> data-tone="neutral"  text: "not in a structured record"
<mat-chip> data-tone="approved"  text: "spec-v3 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "spec-v4 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "9e5fa9a approved, 2026-11-28"
<mat-chip> data-tone="approved"  text: "9e5fa9a approved, 2026-11-28"
<mat-chip> data-tone="approved"  text: "9e5fa9a approved, 2026-11-28"
<mat-chip> data-tone="approved"  text: "spec-v1 approved, 2026-11-28"
<mat-chip> data-tone="neutral"  text: "none"
<mat-chip> data-tone="neutral"  text: "none"
<mat-chip> data-tone="neutral"  text: "none"
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs tones /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html
<mat-chip> data-tone="changes"  text: "spec-v1 changes requested, 2026-11-27"
<mat-chip> data-tone="changes"  text: "spec-v2 changes requested, 2026-11-27"
<mat-chip> data-tone="approved"  text: "spec-v3 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "74c272b approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
<mat-chip> data-tone="changes"  text: "74c272b changes requested, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
<mat-chip> data-tone="approved"  text: "b1b5c98 approved, 2026-11-27"
exit code: 0
```

### Report view (/view/002/verification/round-2/report.md)

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs article-counts /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html
article found: true; article opening tag: <article class="markdown-body">
<table inside article: 3
<h1 inside article: 1
<h2 inside article: 8
<h3 inside article: 0
<code inside article: 118
<pre inside article: 0
<blockquote inside article: 1
<thead inside article: 3
<th inside article: 11
article text contains "|---|": false
article text contains "**": false
article raw HTML contains "|---|": false; contains "**": false
exit code: 0
```

```
$ grep -o '<table\b' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html | wc -l; grep -o '<h1\b' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html | wc -l; grep -o '<h2\b' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html | wc -l; grep -o '<code\b' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html | wc -l; grep -o '<pre\b' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html | wc -l
3
1
8
118
0
exit code: 1
```

(The grep line above counts table, h1, h2, code, pre over the whole page DOM, not only the article.)

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs headings /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html
<h1 id="work-item-002-verification-report-round-2">  text: "Work item 002: Verification report, round 2"
<h2 id="1-integrity">  text: "1. Integrity"
<h2 id="2-regression-scope">  text: "2. Regression scope"
<h2 id="3-defect-2">  text: "3. Defect 2"
<h2 id="4-checklist-gaps-round-1-section-3-against-testssmokegatereadmemd-at-b1b5c98">  text: "4. Checklist gaps (round-1 section 3) against tests/smoke/gate/README.md at b1b5c98"
<h2 id="5-acceptance-criteria">  text: "5. Acceptance criteria"
<h2 id="6-new-defects-and-risks">  text: "6. New defects and risks"
<h2 id="7-limitations">  text: "7. Limitations"
<h2 id="8-overall">  text: "8. Overall"
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html '<blockquote'
<blockquote>
<p>Written by the independent checker subagent. The orchestrating session saves it as-is, because the harness doesn't let subagents write files.</p>
</blockquote>
---
exit code: 0
```

### /view/001/idea.md headings and ids

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs headings /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-001-idea.html
<h1 id="001--idea">  text: "001 — Idea"
<h2 id="original-request">  text: "Original request"
<h2 id="triage">  text: "Triage"
<h3 id="user-problem">  text: "User problem"
<h3 id="smallest-demonstrable-outcome">  text: "Smallest demonstrable outcome"
<h3 id="decisions-that-affect-this-outcome">  text: "Decisions that affect this outcome"
exit code: 0
```

### /view/002/status.md: hrefs inside the article, breadcrumb and Raw link

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs article-hrefs /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.html
<a href="/view/002/verification/report.md">  text: "verification/report.md"
<a href="/view/002/verification/round-2/report.md">  text: "verification/round-2/report.md"
<a href="/view/002/spec-v3.md">  text: "spec-v3.md"
<a href="/view/002/idea.md#original-request">  text: "idea.md"
<a href="/view/002/idea.md#triage">  text: "idea.md"
<a href="/view/002/spec-v1.md">  text: "spec-v1.md"
<a href="/view/002/review-v1.md">  text: "review-v1.md"
<a href="/view/002/spec-v2.md">  text: "spec-v2.md"
<a href="/view/002/review-v2.md">  text: "review-v2.md"
<a href="/view/002/spec-v3.md">  text: "spec-v3.md"
<a href="/view/002/feedback/code-review-74c272b.md">  text: "feedback/code-review-74c272b.md"
<a href="/view/002/verification/report.md">  text: "verification/report.md"
<a href="/view/002/verification/run-A/replies.md">  text: "A"
<a href="/view/002/verification/run-B/replies.md">  text: "B"
<a href="/view/002/verification/trace/answer.md">  text: "trace"
<a href="/view/002/feedback/verification-74c272b.md">  text: "feedback/verification-74c272b.md"
<a href="/view/002/feedback/code-review-b1b5c98.md">  text: "feedback/code-review-b1b5c98.md"
<a href="/view/002/verification/round-2/report.md">  text: "verification/round-2/report.md"
<a href="/view/002/verification/round-2/run-C/replies.md">  text: "C"
<a href="/view/002/feedback/verification-b1b5c98.md">  text: "feedback/verification-b1b5c98.md"
<a href="/view/002/feedback/product-review-b1b5c98.md">  text: "feedback/product-review-b1b5c98.md"
<a href="/view/002/feedback/code-review-74c272b.md">  text: "feedback/code-review-74c272b.md"
<a href="/view/002/feedback/verification-74c272b.md">  text: "feedback/verification-74c272b.md"
<a href="/view/002/feedback/code-review-b1b5c98.md">  text: "feedback/code-review-b1b5c98.md"
<a href="/view/002/feedback/verification-b1b5c98.md">  text: "feedback/verification-b1b5c98.md"
<a href="/view/002/feedback/product-review-b1b5c98.md">  text: "feedback/product-review-b1b5c98.md"
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.html '<nav[^>]*breadcrumb|<[a-z]+[^>]*class="breadcrumb'
<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a routerlink="/" href="/">Work items</a></li><li><a href="/work-items/002">002</a></li><!----><li aria-current="page"><span class="file-path">status.md</span></li></ol></nav>
---
<ol class="breadcrumb"><li><a routerlink="/" href="/">Work items</a></li><li><a href="/work-items/002">002</a></li><!----><li aria-current="page"><span class="file-path">status.md</span></li></ol>
---
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-status.html '<a[^>]*href="/files/'
<a class="raw-link" href="/files/002/status.md">Raw</a>
---
exit code: 0
```

### 02-test.log view: pre element vs file on disk

Normalisation: HTML entities in the `<pre>` inner HTML are decoded (`&lt; &gt; &quot; &#39; &amp; &#N; &#xN;`). Line endings: Chrome's `--dump-dom` writes stdout in text mode on Windows, so the dump file has `\r\n` for every DOM `\n`, and a DOM `\r\n` appears as `\r\r\n` (the dump of this page has 129 `\r\r\n`, matching the 129 `\r\n` in the working-tree file; `git ls-files --eol` shows `i/lf w/crlf`, i.e. autocrlf=true converted it at checkout). The comparison therefore replaces `/\r+\n/` with `\n` on both sides. The plain CRLF->LF comparison is also printed and is false because of this artefact.

```
$ node -e 'const fs=require("fs");for(const f of process.argv.slice(1)){const b=fs.readFileSync(f,"latin1");console.log(f.split("/").pop(),"CRCRLF:",(b.match(/\r\r\n/g)||[]).length,"CRLF:",(b.match(/\r\n/g)||[]).length)}' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html docs/work-items/003/verification/run-A/02-test.log
06-dom-view-003-02-test-log.html CRCRLF: 129 CRLF: 208
02-test.log CRCRLF: 0 CRLF: 129
exit code: 0
```

```
$ git ls-files --eol docs/work-items/003/verification/run-A/02-test.log
i/lf    w/crlf  attr/                 	docs/work-items/003/verification/run-A/02-test.log
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs pre-vs-file /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html docs/work-items/003/verification/run-A/02-test.log
pre opening tag: <pre tabindex="0" class="text-file">
pre contains child tags: false
disk bytes: 6615; disk has CRLF: true; pre text length: 6498
pre text === disk text (after CRLF->LF on both): false
pre text === disk text with trailing newline trimmed on both: false
pre text === disk text (after /\r+\n/ -> \n on both): true
lengths after that normalisation: pre 6240, disk 6240
first difference at index 163: dom="\r\n\r\n> dashboard@0.0.0 test\r\n> node --disable-warning=Experim" disk="\n\n> dashboard@0.0.0 test\n> node --disable-warning=Experiment"
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html '<nav[^>]*breadcrumb|<[a-z]+[^>]*class="breadcrumb'
<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a routerlink="/" href="/">Work items</a></li><li><a href="/work-items/003">003</a></li><!----><li aria-current="page"><span class="file-path">verification/run-A/02-test.log</span></li></ol></nav>
---
<ol class="breadcrumb"><li><a routerlink="/" href="/">Work items</a></li><li><a href="/work-items/003">003</a></li><!----><li aria-current="page"><span class="file-path">verification/run-A/02-test.log</span></li></ol>
---
exit code: 0
```

### /work-items/002: Workflow revision cells

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html '<td[^>]*mat-column-workflowRevision'
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->08db389<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->08db389<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->08db389<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->08db389<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a (implements the workflow)<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->74c272b<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->skill at <!----><code>74c272b</code><!----><!----><!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->74c272b<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->n/a (implements the workflow)<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->b1b5c98<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->skill at <!----><code>b1b5c98</code><!----><!----><!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->b1b5c98<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->b1b5c98<!----><!----></app-inline-code></td>
---
<td mat-cell="" class="mat-mdc-cell mdc-data-table__cell cdk-cell cdk-column-workflowRevision mat-column-workflowRevision" role="cell"><app-inline-code><!----><!---->skill at <!----><code>b1b5c98</code><!----><!----><!----><!----></app-inline-code></td>
---
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-wi-002.html '<td[^>]*mat-column-workflowRevision' | grep -c '`'
0
exit code: 1
```

(Count of output lines from the workflow-revision cells that contain a backtick character; grep -c exits 1 when the count is 0.)

Note on the whole-page grep counts block in the report-view section: its exit code 1 comes from `-o pipefail` and the last `grep -o '<pre\b'`, which matched nothing (count 0); the counts printed are complete.

### Raw links on the report view and the 02-test.log view

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html '<a[^>]*href="/files/'
<a class="raw-link" href="/files/002/verification/round-2/report.md">Raw</a>
---
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-002-round2-report.html '<nav[^>]*breadcrumb'
<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a routerlink="/" href="/">Work items</a></li><li><a href="/work-items/002">002</a></li><!----><li aria-current="page"><span class="file-path">verification/round-2/report.md</span></li></ol></nav>
---
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/06-dom-view-003-02-test-log.html '<a[^>]*href="/files/'
<a class="raw-link" href="/files/003/verification/run-A/02-test.log">Raw</a>
---
exit code: 0
```

## External references in the built app

Built files (cwd = clone root):

```
$ ls -la tools/dashboard/dist/dashboard/browser
total 560
drwxr-xr-x 1 gctom 197121      0 Nov 28 13:46 .
drwxr-xr-x 1 gctom 197121      0 Nov 28 13:46 ..
-rw-r--r-- 1 gctom 197121  15086 Nov 28 13:45 favicon.ico
-rw-r--r-- 1 gctom 197121   9540 Nov 28 13:46 index.html
-rw-r--r-- 1 gctom 197121 523170 Nov 28 13:46 main-5IJQCOJB.js
-rw-r--r-- 1 gctom 197121  14180 Nov 28 13:46 styles-3AN7ZIAV.css
exit code: 0
```

```
$ cat tools/dashboard/dist/dashboard/browser/index.html
<!doctype html>
<html lang="en" data-beasties-container>
<head>
  <meta charset="utf-8">
  <title>Work-item dashboard</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
<style>html{color-scheme:light dark;--mat-sys-background:light-dark(#faf9fd, #121316);--mat-sys-error:light-dark(#ba1a1a, #ffb4ab);--mat-sys-error-container:light-dark(#ffdad6, #93000a);--mat-sys-inverse-on-surface:light-dark(#f2f0f4, #2f3033);--mat-sys-inverse-primary:light-dark(#abc7ff, #005cbb);--mat-sys-inverse-surface:light-dark(#2f3033, #e3e2e6);--mat-sys-on-background:light-dark(#1a1b1f, #e3e2e6);--mat-sys-on-error:light-dark(#ffffff, #690005);--mat-sys-on-error-container:light-dark(#93000a, #ffdad6);--mat-sys-on-primary:light-dark(#ffffff, #002f65);--mat-sys-on-primary-container:light-dark(#00458f, #d7e3ff);--mat-sys-on-primary-fixed:light-dark(#001b3f, #001b3f);--mat-sys-on-primary-fixed-variant:light-dark(#00458f, #00458f);--mat-sys-on-secondary:light-dark(#ffffff, #283041);--mat-sys-on-secondary-container:light-dark(#3e4759, #dae2f9);--mat-sys-on-secondary-fixed:light-dark(#131c2b, #131c2b);--mat-sys-on-secondary-fixed-variant:light-dark(#3e4759, #3e4759);--mat-sys-on-surface:light-dark(#1a1b1f, #e3e2e6);--mat-sys-on-surface-variant:light-dark(#44474e, #e0e2ec);--mat-sys-on-tertiary:light-dark(#ffffff, #0001ac);--mat-sys-on-tertiary-container:light-dark(#0000ef, #e0e0ff);--mat-sys-on-tertiary-fixed:light-dark(#00006e, #00006e);--mat-sys-on-tertiary-fixed-variant:light-dark(#0000ef, #0000ef);--mat-sys-outline:light-dark(#74777f, #8e9099);--mat-sys-outline-variant:light-dark(#c4c6d0, #44474e);--mat-sys-primary:light-dark(#005cbb, #abc7ff);--mat-sys-primary-container:light-dark(#d7e3ff, #00458f);--mat-sys-primary-fixed:light-dark(#d7e3ff, #d7e3ff);--mat-sys-primary-fixed-dim:light-dark(#abc7ff, #abc7ff);--mat-sys-scrim:light-dark(#000000, #000000);--mat-sys-secondary:light-dark(#565e71, #bec6dc);--mat-sys-secondary-container:light-dark(#dae2f9, #3e4759);--mat-sys-secondary-fixed:light-dark(#dae2f9, #dae2f9);--mat-sys-secondary-fixed-dim:light-dark(#bec6dc, #bec6dc);--mat-sys-shadow:light-dark(#000000, #000000);--mat-sys-surface:light-dark(#faf9fd, #121316);--mat-sys-surface-bright:light-dark(#faf9fd, #38393c);--mat-sys-surface-container:light-dark(#efedf0, #1f2022);--mat-sys-surface-container-high:light-dark(#e9e7eb, #292a2c);--mat-sys-surface-container-highest:light-dark(#e3e2e6, #343537);--mat-sys-surface-container-low:light-dark(#f4f3f6, #1a1b1f);--mat-sys-surface-container-lowest:light-dark(#ffffff, #0d0e11);--mat-sys-surface-dim:light-dark(#dbd9dd, #121316);--mat-sys-surface-tint:light-dark(#005cbb, #abc7ff);--mat-sys-surface-variant:light-dark(#e0e2ec, #44474e);--mat-sys-tertiary:light-dark(#343dff, #bec2ff);--mat-sys-tertiary-container:light-dark(#e0e0ff, #0000ef);--mat-sys-tertiary-fixed:light-dark(#e0e0ff, #e0e0ff);--mat-sys-tertiary-fixed-dim:light-dark(#bec2ff, #bec2ff);--mat-sys-neutral-variant20:#2d3038;--mat-sys-neutral10:#1a1b1f;--mat-sys-level0:0px 0px 0px 0px rgba(0, 0, 0, .2), 0px 0px 0px 0px rgba(0, 0, 0, .14), 0px 0px 0px 0px rgba(0, 0, 0, .12);--mat-sys-level1:0px 2px 1px -1px rgba(0, 0, 0, .2), 0px 1px 1px 0px rgba(0, 0, 0, .14), 0px 1px 3px 0px rgba(0, 0, 0, .12);--mat-sys-level2:0px 3px 3px -2px rgba(0, 0, 0, .2), 0px 3px 4px 0px rgba(0, 0, 0, .14), 0px 1px 8px 0px rgba(0, 0, 0, .12);--mat-sys-level3:0px 3px 5px -1px rgba(0, 0, 0, .2), 0px 6px 10px 0px rgba(0, 0, 0, .14), 0px 1px 18px 0px rgba(0, 0, 0, .12);--mat-sys-level4:0px 5px 5px -3px rgba(0, 0, 0, .2), 0px 8px 10px 1px rgba(0, 0, 0, .14), 0px 3px 14px 2px rgba(0, 0, 0, .12);--mat-sys-level5:0px 7px 8px -4px rgba(0, 0, 0, .2), 0px 12px 17px 2px rgba(0, 0, 0, .14), 0px 5px 22px 4px rgba(0, 0, 0, .12);--mat-sys-body-large:400 1rem / 1.5rem system-ui, Segoe UI, sans-serif;--mat-sys-body-large-font:system-ui, Segoe UI, sans-serif;--mat-sys-body-large-line-height:1.5rem;--mat-sys-body-large-size:1rem;--mat-sys-body-large-tracking:.031rem;--mat-sys-body-large-weight:400;--mat-sys-body-medium:400 .875rem / 1.25rem system-ui, Segoe UI, sans-serif;--mat-sys-body-medium-font:system-ui, Segoe UI, sans-serif;--mat-sys-body-medium-line-height:1.25rem;--mat-sys-body-medium-size:.875rem;--mat-sys-body-medium-tracking:.016rem;--mat-sys-body-medium-weight:400;--mat-sys-body-small:400 .75rem / 1rem system-ui, Segoe UI, sans-serif;--mat-sys-body-small-font:system-ui, Segoe UI, sans-serif;--mat-sys-body-small-line-height:1rem;--mat-sys-body-small-size:.75rem;--mat-sys-body-small-tracking:.025rem;--mat-sys-body-small-weight:400;--mat-sys-display-large:400 3.562rem / 4rem system-ui, Segoe UI, sans-serif;--mat-sys-display-large-font:system-ui, Segoe UI, sans-serif;--mat-sys-display-large-line-height:4rem;--mat-sys-display-large-size:3.562rem;--mat-sys-display-large-tracking:-.016rem;--mat-sys-display-large-weight:400;--mat-sys-display-medium:400 2.812rem / 3.25rem system-ui, Segoe UI, sans-serif;--mat-sys-display-medium-font:system-ui, Segoe UI, sans-serif;--mat-sys-display-medium-line-height:3.25rem;--mat-sys-display-medium-size:2.812rem;--mat-sys-display-medium-tracking:0;--mat-sys-display-medium-weight:400;--mat-sys-display-small:400 2.25rem / 2.75rem system-ui, Segoe UI, sans-serif;--mat-sys-display-small-font:system-ui, Segoe UI, sans-serif;--mat-sys-display-small-line-height:2.75rem;--mat-sys-display-small-size:2.25rem;--mat-sys-display-small-tracking:0;--mat-sys-display-small-weight:400;--mat-sys-headline-large:400 2rem / 2.5rem system-ui, Segoe UI, sans-serif;--mat-sys-headline-large-font:system-ui, Segoe UI, sans-serif;--mat-sys-headline-large-line-height:2.5rem;--mat-sys-headline-large-size:2rem;--mat-sys-headline-large-tracking:0;--mat-sys-headline-large-weight:400;--mat-sys-headline-medium:400 1.75rem / 2.25rem system-ui, Segoe UI, sans-serif;--mat-sys-headline-medium-font:system-ui, Segoe UI, sans-serif;--mat-sys-headline-medium-line-height:2.25rem;--mat-sys-headline-medium-size:1.75rem;--mat-sys-headline-medium-tracking:0;--mat-sys-headline-medium-weight:400;--mat-sys-headline-small:400 1.5rem / 2rem system-ui, Segoe UI, sans-serif;--mat-sys-headline-small-font:system-ui, Segoe UI, sans-serif;--mat-sys-headline-small-line-height:2rem;--mat-sys-headline-small-size:1.5rem;--mat-sys-headline-small-tracking:0;--mat-sys-headline-small-weight:400;--mat-sys-label-large:500 .875rem / 1.25rem system-ui, Segoe UI, sans-serif;--mat-sys-label-large-font:system-ui, Segoe UI, sans-serif;--mat-sys-label-large-line-height:1.25rem;--mat-sys-label-large-size:.875rem;--mat-sys-label-large-tracking:.006rem;--mat-sys-label-large-weight:500;--mat-sys-label-large-weight-prominent:700;--mat-sys-label-medium:500 .75rem / 1rem system-ui, Segoe UI, sans-serif;--mat-sys-label-medium-font:system-ui, Segoe UI, sans-serif;--mat-sys-label-medium-line-height:1rem;--mat-sys-label-medium-size:.75rem;--mat-sys-label-medium-tracking:.031rem;--mat-sys-label-medium-weight:500;--mat-sys-label-medium-weight-prominent:700;--mat-sys-label-small:500 .688rem / 1rem system-ui, Segoe UI, sans-serif;--mat-sys-label-small-font:system-ui, Segoe UI, sans-serif;--mat-sys-label-small-line-height:1rem;--mat-sys-label-small-size:.688rem;--mat-sys-label-small-tracking:.031rem;--mat-sys-label-small-weight:500;--mat-sys-title-large:400 1.375rem / 1.75rem system-ui, Segoe UI, sans-serif;--mat-sys-title-large-font:system-ui, Segoe UI, sans-serif;--mat-sys-title-large-line-height:1.75rem;--mat-sys-title-large-size:1.375rem;--mat-sys-title-large-tracking:0;--mat-sys-title-large-weight:400;--mat-sys-title-medium:500 1rem / 1.5rem system-ui, Segoe UI, sans-serif;--mat-sys-title-medium-font:system-ui, Segoe UI, sans-serif;--mat-sys-title-medium-line-height:1.5rem;--mat-sys-title-medium-size:1rem;--mat-sys-title-medium-tracking:.009rem;--mat-sys-title-medium-weight:500;--mat-sys-title-small:500 .875rem / 1.25rem system-ui, Segoe UI, sans-serif;--mat-sys-title-small-font:system-ui, Segoe UI, sans-serif;--mat-sys-title-small-line-height:1.25rem;--mat-sys-title-small-size:.875rem;--mat-sys-title-small-tracking:.006rem;--mat-sys-title-small-weight:500;--mat-sys-corner-extra-large:28px;--mat-sys-corner-extra-large-top:28px 28px 0 0;--mat-sys-corner-extra-small:4px;--mat-sys-corner-extra-small-top:4px 4px 0 0;--mat-sys-corner-full:9999px;--mat-sys-corner-large:16px;--mat-sys-corner-large-end:0 16px 16px 0;--mat-sys-corner-large-start:16px 0 0 16px;--mat-sys-corner-large-top:16px 16px 0 0;--mat-sys-corner-medium:12px;--mat-sys-corner-none:0;--mat-sys-corner-small:8px;--mat-sys-dragged-state-layer-opacity:.16;--mat-sys-focus-state-layer-opacity:.12;--mat-sys-hover-state-layer-opacity:.08;--mat-sys-pressed-state-layer-opacity:.12;--mat-toolbar-container-background-color:var(--mat-sys-surface-container);--mat-toolbar-container-text-color:var(--mat-sys-on-surface)}body{margin:0;background:var(--mat-sys-surface);color:var(--mat-sys-on-surface);font:var(--mat-sys-body-medium)}</style><link rel="stylesheet" href="styles-3AN7ZIAV.css" media="print" data-beasties-media="all"><noscript><link rel="stylesheet" href="styles-3AN7ZIAV.css"></noscript></head>
<body>
  <app-root></app-root>
<script src="main-5IJQCOJB.js" type="module"></script><script>document.querySelectorAll('link[data-beasties-media]').forEach(function(l){l.media=l.getAttribute('data-beasties-media');l.removeAttribute('data-beasties-media')})</script></body>
</html>
exit code: 0
```

```
$ grep -o '<link[^>]*>' tools/dashboard/dist/dashboard/browser/index.html
<link rel="icon" type="image/x-icon" href="favicon.ico">
<link rel="stylesheet" href="styles-3AN7ZIAV.css" media="print" data-beasties-media="all">
<link rel="stylesheet" href="styles-3AN7ZIAV.css">
exit code: 0
```

```
$ grep -o '<script[^>]*>' tools/dashboard/dist/dashboard/browser/index.html
<script src="main-5IJQCOJB.js" type="module">
<script>
exit code: 0
```

```
$ grep -Eo 'https?://[^"'\'' )]+' tools/dashboard/dist/dashboard/browser/index.html | sort | uniq -c
exit code: 1
```

```
$ grep -Eoc 'fonts.googleapis|gstatic|@font-face|cdn' tools/dashboard/dist/dashboard/browser/index.html
0
exit code: 1
```

CSS:
```
$ for f in tools/dashboard/dist/dashboard/browser/*.css; do echo "== $f"; for p in 'fonts.googleapis' 'gstatic' '@font-face' 'cdn' '@import' 'url(' 'https\?://'; do printf '%-18s %s\n' "$p" "$(grep -o "$p" $f | wc -l)"; done; done
== tools/dashboard/dist/dashboard/browser/styles-3AN7ZIAV.css
fonts.googleapis   0
gstatic            0
@font-face         0
cdn                0
@import            0
url(               0
https\?://         0
exit code: 0
```

```
$ grep -Eo '(@import[^;]*;|url\([^)]*\)|https?://[^"'\'' )]+)' tools/dashboard/dist/dashboard/browser/*.css | sort | uniq -c
exit code: 1
```

JS bundles: distinct http(s) hosts and counts:
```
$ ls tools/dashboard/dist/dashboard/browser/*.js
tools/dashboard/dist/dashboard/browser/main-5IJQCOJB.js
exit code: 0
```

```
$ grep -Eoh 'https?://[^"'\'' )]+' tools/dashboard/dist/dashboard/browser/*.js | sed -E 's#^(https?://[^/]+).*#\1#' | sort | uniq -c | sort -rn
      8 http://www.w3.org
      1 https://github.com
      1 https://angular.dev
      1 http://fake
      1 http://${v}`
      1 http://${e.url}`
exit code: 0
```

```
$ grep -Eoh 'https?://[^"'\'' )]+' tools/dashboard/dist/dashboard/browser/*.js | sort | uniq -c | sort -rn
      2 http://www.w3.org/2000/svg
      2 http://www.w3.org/1998/Math/MathML
      1 https://github.com/valeriangalliat/markdown-it-anchor#permalinks
      1 https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss
      1 http://www.w3.org/XML/1998/namespace
      1 http://www.w3.org/2000/xmlns/
      1 http://www.w3.org/1999/xlink
      1 http://www.w3.org/1999/xhtml
      1 http://fake
      1 http://${v}`
      1 http://${e.url}`
exit code: 0
```

```
$ grep -Eoc 'fonts.googleapis|gstatic|@font-face' tools/dashboard/dist/dashboard/browser/*.js
0
exit code: 1
```

```
$ grep -o -e '@import' -e 'url(' -e '@font-face' tools/dashboard/dist/dashboard/browser/index.html | sort | uniq -c
exit code: 1
```

Notes: in this section an exit code 1 comes from `grep` finding no match (with `-o pipefail`, a pipeline returns grep's 1 even when later stages succeed). The `http://${v}` and `http://${e.url}` entries are the regex cutting at a backtick inside template literals in the minified JS; `http://fake` and the w3.org namespace URIs are strings inside the bundle, listed as found.
