# Step 9: Screenshots

All runs use headless Chrome with a throwaway profile (`--user-data-dir`, added as in step 6). Dark runs add `--force-dark-mode --blink-settings=preferredColorScheme=0`.

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900  --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-overview.png)" http://127.0.0.1:8765/ 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-overview.png | awk '{print $5, $NF}'
85802 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-light-1366x900-overview.png
85802 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-overview.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900  --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-wi-002.png)" http://127.0.0.1:8765/work-items/002 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-wi-002.png | awk '{print $5, $NF}'
78629 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-light-1366x900-wi-002.png
78629 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-wi-002.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900  --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-view-002-round2-report.png)" http://127.0.0.1:8765/view/002/verification/round-2/report.md 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-view-002-round2-report.png | awk '{print $5, $NF}'
109660 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-light-1366x900-view-002-round2-report.png
109660 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x900-view-002-round2-report.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --force-dark-mode --blink-settings=preferredColorScheme=0 --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-overview.png)" http://127.0.0.1:8765/ 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-overview.png | awk '{print $5, $NF}'
86424 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-dark-1366x900-overview.png
86424 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-overview.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --force-dark-mode --blink-settings=preferredColorScheme=0 --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-wi-002.png)" http://127.0.0.1:8765/work-items/002 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-wi-002.png | awk '{print $5, $NF}'
79800 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-dark-1366x900-wi-002.png
79800 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-wi-002.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --force-dark-mode --blink-settings=preferredColorScheme=0 --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-view-002-round2-report.png)" http://127.0.0.1:8765/view/002/verification/round-2/report.md 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-view-002-round2-report.png | awk '{print $5, $NF}'
113598 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-dark-1366x900-view-002-round2-report.png
113598 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-dark-1366x900-view-002-round2-report.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,2400  --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-overview.png)" http://127.0.0.1:8765/ 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-overview.png | awk '{print $5, $NF}'
95141 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-light-1366x2400-overview.png
95141 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-overview.png
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,2400  --screenshot="$(cygpath -w /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-wi-002.png)" http://127.0.0.1:8765/work-items/002 2>&1 | tail -3; ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-wi-002.png | awk '{print $5, $NF}'
215937 bytes written to file C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\run-A\09-light-1366x2400-wi-002.png
215937 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/09-light-1366x2400-wi-002.png
exit code: 0
```

## What each screenshot shows (viewed with the Read tool)

- `09-light-1366x900-overview.png`: light grey header bar "Work items" with "Read at 2026-11-28 13:51" at the right; "Overview" heading; a bordered table with columns #, Title, Stage, Next actor, Spec review, Code review, Verification, Product review, Evidence, one row per work item 001–004. Approved decisions are light-green chips, "not in a structured record" and "none" are grey chips; chip text is underlined (links). Inside the narrow gate columns the chip text wraps over two or three lines (for example `b1b5c98` / `approved,` / `2026-11-27`; `not in a` / `structured` / `record`); the hash and the date each stay on one line. Evidence cells wrap (`14 rows; latest: 9.` / `Ship`). 004's Next actor cell shows inline code cut with an ellipsis: `( npm start --prefix to…`, followed by "then ask for the implementation to be committed for code review." No horizontal page scrollbar is visible.
- `09-light-1366x900-wi-002.png`: header bar; breadcrumb "Work items › 002"; title "002 — Gate feedback recorded on the work item, linked to commits"; Stage/Next actor/Status file facts (`/gate` shown as code); "Review decisions" with chips per gate: spec-v1 and spec-v2 "changes requested" in amber chips, the approved ones in green chips, "(round 1)" after code review/verification/product review chips; the 74c272b verification "changes requested" chip is amber. The Evidence table header (Stage, Evidence, Date, Model, Workflow revision) is at the bottom edge; a vertical page scrollbar and an inner scrollbar on the table frame are visible.
- `09-light-1366x900-view-002-round2-report.png`: header bar (no Read-at text on this page); breadcrumb "Work items › 002 › verification/round-2/report.md" with a "Raw" link at the right; the rendered report: an H1 with an underline rule, a block quote with a left bar, a bullet list with bold labels and inline code in monospace with grey background, nested bullets, "1. Integrity" H2. The content column is about 960 px wide, leaving empty space at the right.
- `09-dark-1366x900-overview.png`: looks dark: near-black page background, dark grey header bar, light text. Approved chips are dark green with light text, grey chips are dark slate with light text, links light blue. Same layout and wrapping as the light version.
- `09-dark-1366x900-wi-002.png`: looks dark. "changes requested" chips are brown/amber with light text, approved chips dark green, distinguishable from each other. Same layout as light.
- `09-dark-1366x900-view-002-round2-report.png`: looks dark: dark background, light body text, inline code with a darker grey background, block quote bar visible, Raw link light blue.
- `09-light-1366x2400-overview.png`: same overview as the 900-high capture; the table ends about a quarter of the way down and the rest is empty page background. (Displayed to me downscaled to 1138x2000.)
- `09-light-1366x2400-wi-002.png`: full details page: review decisions as above, then the complete Evidence table with 18 rows (1. Intake … 9. Ship). Dates (`2026-11-27`) stay on one line; Workflow revision cells show `n/a`, `08db389`, `74c272b`, `b1b5c98`, `n/a (implements the workflow)` and "skill at" followed by the hash in a grey code box (`74c272b`, `b1b5c98`); no backtick characters are visible. Some Stage cells wrap ("5." / "Implementation", "7. Verification" / "(round 2)"). Model cells wrap over several lines. The table's bottom edge is visible above empty space; no clipping is visible. (Displayed to me downscaled to 1138x2000.)
