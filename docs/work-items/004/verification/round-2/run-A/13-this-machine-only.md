# Step 13: This machine only

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ netstat -ano | grep ':8765'
  TCP    127.0.0.1:8765         0.0.0.0:0              LISTENING       1700
  TCP    127.0.0.1:53267        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:53329        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:54707        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:54857        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:55443        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:57521        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:60395        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:60396        127.0.0.1:8765         TIME_WAIT       0
  TCP    127.0.0.1:60400        127.0.0.1:8765         TIME_WAIT       0
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 5 -o /dev/null -w '%{http_code}\n' http://192.168.1.18:8765/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 5 -o /dev/null -w '%{http_code}\n' http://172.31.32.1:8765/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 5 -o /dev/null -w '%{http_code}\n' http://172.28.160.1:8765/
000
exit code: 7
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2`
```
$ curl -s -m 5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8765/; curl -s -m 5 -o /dev/null -w '%{http_code}\n' http://localhost:8765/
200
200
exit code: 0
```

## Notes
- Only `127.0.0.1:8765` is LISTENING (PID 1700); curl to 192.168.1.18, 172.31.32.1 and 172.28.160.1 on port 8765 failed (exit codes above; `000`). 127.0.0.1 answered 200; the `localhost` line was added for context.
