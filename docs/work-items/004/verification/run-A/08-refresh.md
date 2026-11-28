# Step 8: Refresh without restart

cwd = clone root. The server from step 3 (PID 31244) kept running throughout.

```
$ cp docs/work-items/001/status.md /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-backup-001-status.md
exit code: 0
```

```
$ grep -n 'Current stage' docs/work-items/001/status.md
4:- **Current stage:** 10. Monitor
exit code: 0
```

```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log("001 stage:",JSON.parse(s).workItems.find(w=>w.id==="001").stage))'
001 stage: 10. Monitor
exit code: 0
```

```
$ sed -i 's/^- \*\*Current stage:\*\*.*/- **Current stage:** 5. Implementation (not started)/' docs/work-items/001/status.md
exit code: 0
```

```
$ grep -n 'Current stage' docs/work-items/001/status.md
4:- **Current stage:** 5. Implementation (not started)
exit code: 0
```

```
$ git diff --stat
warning: in the working copy of 'docs/work-items/001/status.md', LF will be replaced by CRLF the next time Git touches it
 docs/work-items/001/status.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)
exit code: 0
```

```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log("001 stage:",JSON.parse(s).workItems.find(w=>w.id==="001").stage))'
001 stage: 5. Implementation (not started)
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/ > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-dom-overview-after-change.html 2>/dev/null; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-dom-overview-after-change.html
71427
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-dom-overview-after-change.html '<tr[^>]*mat-mdc-row' | head -1 | sed -E 's/<[^>]+>/ /g; s/ +/ /g'
 001 /spec , request → reviewable specification 5. Implementation (not started) requester. spec-v2 approved, 2026-11-27 none none none 14 rows; latest: 9. Ship 
exit code: 0
```

```
$ grep -o 'Implementation (not started)' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-dom-overview-after-change.html | wc -l; grep -o '10. Monitor' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-dom-overview-after-change.html | wc -l
1
2
exit code: 0
```

## Restore

```
$ cp /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-backup-001-status.md docs/work-items/001/status.md
exit code: 0
```

```
$ cmp /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/08-backup-001-status.md docs/work-items/001/status.md && echo restored-identical
restored-identical
exit code: 0
```

```
$ git status --porcelain
exit code: 0
```

```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log("001 stage:",JSON.parse(s).workItems.find(w=>w.id==="001").stage))'
001 stage: 10. Monitor
exit code: 0
```

Notes: the `git diff --stat` warning shows that `sed -i` (Git Bash) wrote the edited file with LF line endings (the working copy had CRLF); the restore copied the backup back and `cmp` reports it byte-identical to the backup. In the overview row extracted after the change, the code review, verification and product review cells read `none` (before the change they read `not in a structured record`); recorded as observed.
