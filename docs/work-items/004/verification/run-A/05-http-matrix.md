# Step 5: HTTP matrix

Each request prints `<status> <content-type>` via curl's `-w '%{http_code} %{content_type}\n'`, body discarded (`-o /dev/null`).

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/work-items/001
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/work-items/004
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/002/status.md
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/002/verification/round-2/report.md
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/003/verification/run-A/02-test.log
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view
404 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/
404 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/nope
404 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s --path-as-is -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/files/../CLAUDE.md
404 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s --path-as-is -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/files/../../CLAUDE.md
404 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s --path-as-is -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/../../CLAUDE.md
200 text/html; charset=utf-8
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/files/002/verification/round-2/report.md
200 text/plain; charset=utf-8
exit code: 0
```

Bodies of the path-traversal responses (first 300 bytes each):
```
$ curl -s --path-as-is http://127.0.0.1:8765/files/../CLAUDE.md | head -c 300; echo
404 Not Found
exit code: 0
```

```
$ curl -s --path-as-is http://127.0.0.1:8765/files/../../CLAUDE.md | head -c 300; echo
404 Not Found
exit code: 0
```

```
$ curl -s --path-as-is http://127.0.0.1:8765/view/../../CLAUDE.md | head -c 300; echo
<!doctype html>
<html lang="en" data-beasties-container>
<head>
  <meta charset="utf-8">
  <title>Work-item dashboard</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <link rel="icon" type="im
exit code: 0
```

Write methods:
```
$ curl -s -X POST -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/api/work-items
405 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s -X PUT -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/api/work-items
405 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s -X POST -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/view/002/status.md
405 text/plain; charset=utf-8
exit code: 0
```

```
$ curl -s -i -X POST http://127.0.0.1:8765/api/work-items | head -c 600; echo
HTTP/1.1 405 Method Not Allowed
Allow: GET
Content-Type: text/plain; charset=utf-8
Content-Length: 22
ETag: W/"16-oRbi35s5Ads6CX3b/W6jGy41dFg"
Date: Sat, 28 Nov 2026 12:47:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

405 Method Not Allowed
exit code: 0
```

```
$ curl -s -i -X POST http://127.0.0.1:8765/view/002/status.md | head -c 600; echo
HTTP/1.1 405 Method Not Allowed
Allow: GET
Content-Type: text/plain; charset=utf-8
Content-Length: 22
ETag: W/"16-oRbi35s5Ads6CX3b/W6jGy41dFg"
Date: Sat, 28 Nov 2026 12:47:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

405 Method Not Allowed
exit code: 0
```

Raw-file byte comparisons (cwd = clone root):
```
$ curl -s -o /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-002-round2-report.md http://127.0.0.1:8765/files/002/verification/round-2/report.md && cmp /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-002-round2-report.md docs/work-items/002/verification/round-2/report.md && echo SAME
SAME
exit code: 0
```

```
$ curl -s -o /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-001-idea.md http://127.0.0.1:8765/files/001/idea.md && cmp /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-001-idea.md docs/work-items/001/idea.md && echo SAME
SAME
exit code: 0
```

```
$ ls -l /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-002-round2-report.md docs/work-items/002/verification/round-2/report.md /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-001-idea.md docs/work-items/001/idea.md
-rw-r--r-- 1 gctom 197121  2664 Nov 28 13:47 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-001-idea.md
-rw-r--r-- 1 gctom 197121 16907 Nov 28 13:47 /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/05-files-002-round2-report.md
-rw-r--r-- 1 gctom 197121  2664 Nov 28 13:45 docs/work-items/001/idea.md
-rw-r--r-- 1 gctom 197121 16907 Nov 28 13:45 docs/work-items/002/verification/round-2/report.md
exit code: 0
```

```
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\n' http://127.0.0.1:8765/files/001/idea.md
200 text/plain; charset=utf-8
exit code: 0
```

Observation (factual, no judgement): in the table above, `/view`, `/view/` and `/nope` returned 404 text/plain; `/files/../CLAUDE.md` and `/files/../../CLAUDE.md` returned 404 text/plain with body `404 Not Found`; `/view/../../CLAUDE.md` (sent verbatim with `--path-as-is`) returned 200 text/html whose body is the Angular index.html shell (first 300 bytes shown above), not the content of CLAUDE.md.
