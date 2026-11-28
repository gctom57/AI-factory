# Step 12: Port options

cwd = clone root. The step-3 server (PID 31244) is listening on 127.0.0.1:8765.

```
$ netstat -ano | grep "127.0.0.1:8765" | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       31244
exit code: 0
```

```
$ cd tools/dashboard && timeout 20 node --disable-warning=ExperimentalWarning server/main.ts
Port 8765 is in use; try --port <another port>
exit code: 1
```

(Run from `tools/dashboard`, wrapped in `timeout 20` as a guard in case it did not exit; exit code 124 would mean the guard fired.)

```
$ timeout 20 node --disable-warning=ExperimentalWarning tools/dashboard/server/main.ts
Port 8765 is in use; try --port <another port>
exit code: 1
```

(Same command run from the clone root, as written in the brief.)

## --port 9000

Command run in the background (cwd = clone root): `npm start --prefix tools/dashboard -- --port 9000 > run-A/12-start-9000.log 2>&1`. Port 9000 was checked free first (`netstat -ano | grep ':9000 '` printed nothing, exit 1). Log at the time of the checks:

```

> dashboard@0.0.0 start
> npm run build && node --disable-warning=ExperimentalWarning server/main.ts --port 9000


> dashboard@0.0.0 build
> ng build && tsc -p tsconfig.server.json

‚ùØ Building...
‚úî Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-5IJQCOJB.js    | main          | 523.17 kB |               141.18 kB
styles-3AN7ZIAV.css | styles        |  14.18 kB |                 2.64 kB

                    | Initial total | 537.35 kB |               143.82 kB

Application bundle generation complete. [4.344 seconds] - 2026-11-28T12:54:38.808Z

Output location: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\tools\dashboard\dist\dashboard

Dashboard at http://127.0.0.1:9000/
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:9000/
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:9000/api/work-items
200 application/json; charset=utf-8
exit code: 0
```

```
$ netstat -ano | grep ':9000' | grep LISTENING
  TCP    127.0.0.1:9000         0.0.0.0:0              LISTENING       14864
exit code: 0
```

Stopping the 9000 server by PID (Ctrl+C cannot be sent from a script):
```
$ taskkill //PID 14864 //F
OpÇration rÇussieˇ: le processus avec PID 14864 a ÇtÇ terminÇ.
exit code: 0
```

```
$ curl -s -m 3 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:9000/
000
exit code: 7
```

```
$ netstat -ano | grep ':9000' | grep LISTENING
exit code: 1
```

```
$ curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/
200
exit code: 0
```

(The last command confirms the step-3 server on 8765 is still answering.)
After the kill, the background wrapper recorded: `npm start (9000) exited with code 1` (the npm parent process exited when its node child was killed).
