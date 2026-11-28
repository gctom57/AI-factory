# Step 15: Stop and final state

Ctrl+C cannot be sent from a script, so servers are stopped by PID.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep LISTENING | grep -E '127.0.0.1:(8765|9000) '
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       3864
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ taskkill //PID 3864 //F
Op‚ration r‚ussieÿ: le processus avec PID 3864 a ‚t‚ termin‚.
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep LISTENING | grep -E ':(8765|9000) '
exit code: 1
```

## Headless Chrome instances started by this run

Every CDP script launched its own Chrome and closed it with `Browser.close`, then checked its PID with tasklist (each transcript ends with 'still running after Browser.close: false'). PIDs: 18104 (first trial, failed), 6268 (second trial), 11456 (step 6), 30092 (step 7), 19844, 21580, 21124 (step 8), 28452 (step 9), 13804 (step 11), 32652 (step 14). Check now:

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ for p in 18104 6268 11456 30092 19844 21580 21124 28452 13804 32652; do tasklist //FI "PID eq $p" //NH | grep -i -q chrome && echo "$p chrome RUNNING" || echo "$p not running"; done
18104 not running
6268 not running
11456 not running
30092 not running
19844 not running
21580 not running
21124 not running
28452 not running
13804 not running
32652 not running
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ ls chrome-prof; ls -la chrome-prof/*/lockfile 2>&1
cdp-4HFlK6
cdp-5CDVjy
cdp-NBLV5B
cdp-RYzB4w
cdp-YkNY72
cdp-gmgYME
cdp-jiphMQ
cdp-llg8Uc
cdp-o8icgI
cdp-ttThv3
ls: cannot access 'chrome-prof/*/lockfile': No such file or directory
exit code: 2
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ rm -rf chrome-prof && echo 'throwaway profiles deleted'; ls chrome-prof 2>&1
throwaway profiles deleted
ls: cannot access 'chrome-prof': No such file or directory
exit code: 2
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ ls -d "$(cygpath -u "$TEMP")"/dashboard-ui-* 2>&1; ls -d /c/Users/gctom/AppData/Local/Temp/dashboard-ui-* 2>&1
ls: cannot access '/tmp/dashboard-ui-*': No such file or directory
ls: cannot access '/c/Users/gctom/AppData/Local/Temp/dashboard-ui-*': No such file or directory
exit code: 2
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c chrome.exe
26
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain --ignored
!! tools/dashboard/.angular/
!! tools/dashboard/dist/
!! tools/dashboard/node_modules/
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git rev-parse HEAD
4c4d6b9c320171712599a5047501d0b862c0adee
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ git -C /h/dev/AI-factory status --porcelain
 M docs/work-items/004/status.md
?? docs/work-items/004/feedback/code-review-4c4d6b9.md
exit code: 0
```

Background wrappers: step 3 `npm start exited with code 1`; step 12 `npm start -- --port 9000 exited with code 1`; step 14 `npm start (offline approx) exited with code 1` (each npm exits 1 after its node child is killed by PID).

## Notes
- Servers started by this run and stopped by PID: 1700 (step 3, port 8765), 6120 (step 12, port 9000), 3864 (step 14, port 8765). After the last stop: curl to 8765 exit 7 (000), nothing LISTENING on 8765 or 9000. The two short-lived "port in use" runs in step 12 exited by themselves.
- 10 throwaway Chrome profiles existed (one per CDP launch, matching the 10 PIDs); none had a lockfile; none of the 10 PIDs is running; the `chrome-prof` folder was deleted. The chrome.exe count (26) is the requester's own Chrome (baseline 21 at step 0; it fluctuates on its own).
- No `dashboard-ui-*` temp folder of check:ui remains.
- Clone: `git status --porcelain` printed nothing (exit 0); with `--ignored`: only `.angular/`, `dist/`, `node_modules/` under tools/dashboard. HEAD still 4c4d6b9câ€¦.
- Deviation: `git -C /h/dev/AI-factory status --porcelain` was run on the requester's repository for context (a read, but Git may refresh the index file); it printed the same two entries as the session's starting snapshot (` M docs/work-items/004/status.md`, `?? docs/work-items/004/feedback/code-review-4c4d6b9.md`). Nothing else touched that repository besides the step-0 `git clone` and the read of spec-v2.md / step-0 `git hash-object` (which only reads).
