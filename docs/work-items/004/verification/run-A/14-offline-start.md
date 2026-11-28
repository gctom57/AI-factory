# Step 14: Approximate offline start

## Stop the step-3 server

Ctrl+C cannot be sent from a script, so the server is stopped by PID.

```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       31244
exit code: 0
```

```
$ taskkill //PID 31244 //F
OpÇration rÇussieˇ: le processus avec PID 31244 a ÇtÇ terminÇ.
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

Step-3 background wrapper recorded: `npm start exited with code 1`

Final content of the step-3 server log after the stop:
```

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

‚ùØ Building...
‚úî Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-5IJQCOJB.js    | main          | 523.17 kB |               141.18 kB
styles-3AN7ZIAV.css | styles        |  14.18 kB |                 2.64 kB

                    | Initial total | 537.35 kB |               143.82 kB

Application bundle generation complete. [3.362 seconds] - 2026-11-28T12:46:35.758Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:8765/
```

## Start with proxies pointed at a dead port and npm offline

The network was NOT physically disconnected; this run only points HTTP(S) proxies at 127.0.0.1:9 (nothing listens there) and sets npm offline mode. Command run in the background (cwd = clone root), stdin redirected from /dev/null so any prompt would end instead of waiting:

```
$ HTTP_PROXY=http://127.0.0.1:9 HTTPS_PROXY=http://127.0.0.1:9 http_proxy=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 npm_config_offline=true NO_UPDATE_NOTIFIER=1 npm start --prefix tools/dashboard < /dev/null > run-A/14-offline-start.log 2>&1
```

Log once the `Dashboard at` line appeared (the build finished without any prompt; full log in `14-offline-start.log`):

```

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

‚ùØ Building...
‚úî Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-5IJQCOJB.js    | main          | 523.17 kB |               141.18 kB
styles-3AN7ZIAV.css | styles        |  14.18 kB |                 2.64 kB

                    | Initial total | 537.35 kB |               143.82 kB

Application bundle generation complete. [2.563 seconds] - 2026-11-28T12:55:48.684Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:8765/
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/api/work-items
200 application/json; charset=utf-8
exit code: 0
```

```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(j.workItems.map(w=>w.id+" "+w.stage).join("\n"))})'
001 10. Monitor
002 10. Monitor
003 10. Monitor
004 5. Implementation
exit code: 0
```

```
$ cmp <(curl -s http://127.0.0.1:8765/api/work-items | sed 's/"readAt":"[^"]*"//') <(sed 's/"readAt":"[^"]*"//' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/04-api-raw.json) && echo 'same as step 4 apart from readAt'
same as step 4 apart from readAt
exit code: 0
```

```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       26304
exit code: 0
```


After the step-15 kill, the step-14 background wrapper recorded: `npm start (offline approx) exited with code 1` (exit code of npm after its node child was killed by PID).
