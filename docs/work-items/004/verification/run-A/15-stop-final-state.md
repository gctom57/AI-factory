# Step 15: Stop and final state

Ctrl+C cannot be sent from a script, so the step-14 server is stopped by PID. cwd = clone root.

```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       26304
exit code: 0
```

```
$ taskkill //PID 26304 //F
Op‚ration r‚ussieÿ: le processus avec PID 26304 a ‚t‚ termin‚.
exit code: 0
```

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/
000
exit code: 7
```

```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
exit code: 1
```

```
$ git status --porcelain
exit code: 0
```

```
$ git status --porcelain --ignored
!! tools/dashboard/.angular/
!! tools/dashboard/dist/
!! tools/dashboard/node_modules/
exit code: 0
```

(`--ignored` added for context: ignored build/install outputs.)

```
$ tasklist //FI "IMAGENAME eq chrome.exe" | grep -c chrome.exe
36
exit code: 0
```

Chrome counts: 29 (taken just before the clone), 32 (step 0), 28 (after the first step-6 trial dump), 32 (step 6 end), now 36. The requester's own Chrome is running and its process count changes on its own, so the counts alone cannot attribute processes.

An attempt to list chrome.exe command lines with PowerShell `Get-CimInstance Win32_Process` (to find any process using this run's profiles) was refused by the agent's permission classifier and did not run. Instead, two indirect checks:
- The PIDs of the Chrome instances started by the CDP script (5744 in step 7, 8372 and a second run in step 11) were each checked by the script after `Browser.close` and reported not running (see 07 and 11 transcripts). The `--dump-dom` and `--screenshot` runs are one-shot and returned before the next command.
- A running Chrome keeps a `lockfile` open in its user-data-dir, which Windows will not let another process delete. Deleting this run's profile directories succeeds only if no Chrome is using them:

```
$ tasklist //FI "PID eq 5744" //FI "IMAGENAME eq chrome.exe"; tasklist //FI "PID eq 8372" //FI "IMAGENAME eq chrome.exe"
Informationÿ: aucune tƒche en service ne correspond aux critŠres sp‚cifi‚s.
Informationÿ: aucune tƒche en service ne correspond aux critŠres sp‚cifi‚s.
exit code: 0
```

```
$ ls /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof; ls -la /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof/*/lockfile 2>&1
cdp-2ZftwG
cdp-kUPvtg
cdp-vPmcLw
p1
ls: cannot access '/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof/*/lockfile': No such file or directory
exit code: 2
```

```
$ rm -rf /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof && echo 'all throwaway profiles deleted'; ls /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof 2>&1
all throwaway profiles deleted
ls: cannot access '/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/chrome-prof': No such file or directory
exit code: 2
```

```
$ ls -d "$(cygpath -u "$TEMP")"/dashboard-ui-* 2>&1
ls: cannot access '/tmp/dashboard-ui-*': No such file or directory
exit code: 2
```

(The last command looks for check-ui.ts's temp folder `dashboard-ui-*` under %TEMP%; the script deletes it on exit.)
```
$ git status --porcelain
exit code: 0
```


Notes: the exit code 2 after `rm -rf ... && echo ...; ls ...` comes from the trailing `ls`, which confirms the folder is gone (the `rm` succeeded, shown by the echo). The `dashboard-ui-*` lookup exit code 2 is `ls` reporting no match; in this Git Bash, `$TEMP` maps to `/tmp`.

Final state of the requester's repository was never touched by this run (only `git clone` read from it).
