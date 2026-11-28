# Step 3: Start

Command (run in the background by the agent's background-task facility, cwd = clone root):

```
$ npm start --prefix tools/dashboard > run-A/03-start-server.log 2>&1
```

Readiness wait: a loop ran `curl -s -o /dev/null -m 2 http://127.0.0.1:8765/` every second until it succeeded; it reported ready on its first or second attempt (the build had already finished by the time the loop started). The full server log is in `03-start-server.log`; its content at this point:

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

Server PID (process listening on 127.0.0.1:8765):
```
$ netstat -ano | grep '127.0.0.1:8765' | grep LISTENING
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       31244
exit code: 0
```

```
$ tasklist //FI "PID eq 31244"

Nom de l'image                 PID Nom de la sessio NumÇro de s Utilisation 
========================= ======== ================ =========== ============
node.exe                     31244 Console                    1    81ˇ748 Ko
exit code: 0
```

No build warnings appear in the log (no 'WARNING' or budget lines).

Note: the step-3 background wrapper recorded `npm start exited with code 1` after the server was killed by PID in step 14.
