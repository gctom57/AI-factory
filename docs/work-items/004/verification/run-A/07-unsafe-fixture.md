# Step 7: Unsafe and outside-link fixture (in the clone only)

cwd = clone root for every command.

```
$ mkdir docs/work-items/900 && cp tools/dashboard/server/test/fixtures/render/unsafe.md tools/dashboard/server/test/fixtures/render/links.md docs/work-items/900/
exit code: 0
```

```
$ printf '%s\n' '# 900 — Status' '' '- **Title:** Verification fixture for unsafe and outside links' '- **Current stage:** 5. Implementation' '- **Next actor:** verifier' > docs/work-items/900/status.md
exit code: 0
```

```
$ ls -la docs/work-items/900
total 3
drwxr-xr-x 1 gctom 197121   0 Nov 28 13:50 .
drwxr-xr-x 1 gctom 197121   0 Nov 28 13:50 ..
-rw-r--r-- 1 gctom 197121 347 Nov 28 13:50 links.md
-rw-r--r-- 1 gctom 197121 147 Nov 28 13:50 status.md
-rw-r--r-- 1 gctom 197121 191 Nov 28 13:50 unsafe.md
exit code: 0
```

```
$ cat docs/work-items/900/status.md
# 900 — Status

- **Title:** Verification fixture for unsafe and outside links
- **Current stage:** 5. Implementation
- **Next actor:** verifier
exit code: 0
```

```
$ cat docs/work-items/900/unsafe.md
# Unsafe input

<script>alert(1)</script>

Inline: <img src=x onerror=alert(1)> stays text.

<img src=x onerror=alert(1)>

![an image](x.png)

[a script link](javascript:alert(1))
exit code: 0
```

```
$ cat docs/work-items/900/links.md
# Links

- [verification/round-2/report.md](verification/round-2/report.md)
- [idea.md](idea.md#triage)
- [CLAUDE.md](../../../CLAUDE.md)
- [run log](verification/run-A/02-test.log)
- [a directory](verification/run-A/)
- [absolute](/etc/passwd)
- [example](https://example.com/)
- [section](#links)
- [mail](mailto:someone@example.com)
exit code: 0
```

```
$ git status --porcelain
?? docs/work-items/900/
exit code: 0
```

## DOM dumps

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/900/unsafe.md > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html
12881
exit code: 0
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --dump-dom http://127.0.0.1:8765/view/900/links.md > /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.stderr.txt; wc -c < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html
13118
exit code: 0
```

## Console / dialog logging attempt (--enable-logging=stderr --v=0)

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --enable-logging=stderr --v=0 --dump-dom http://127.0.0.1:8765/view/900/unsafe.md > /dev/null 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-unsafe.txt; wc -l < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-unsafe.txt; grep -iE 'console|alert|dialog|CONSOLE|javascript' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-unsafe.txt | head -40
1
exit code: 1
```

```
$ "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --user-data-dir="$(cygpath -w $S/chrome-prof/p1)" --virtual-time-budget=10000 --window-size=1366,900 --enable-logging=stderr --v=0 --dump-dom http://127.0.0.1:8765/view/900/links.md > /dev/null 2> /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-links.txt; wc -l < /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-links.txt; grep -iE 'console|alert|dialog|javascript' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-links.txt | head -40
1
exit code: 1
```

The `--enable-logging=stderr --v=0` runs produced one line each (shown below for unsafe.md); no console or dialog lines appeared, so this method did not surface page console output. A CDP-based check follows further down.

```
$ cat /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-unsafe.txt; cat /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-chrome-log-links.txt
[21680:28740:1128/135008.483:INFO:components\enterprise\browser\controller\chrome_browser_cloud_management_controller.cc:247] No machine level policy manager exists.
[31900:29532:1128/135009.392:INFO:components\enterprise\browser\controller\chrome_browser_cloud_management_controller.cc:247] No machine level policy manager exists.
exit code: 0
```

## unsafe.md view

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article '<img(?=[\s>/])' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html
node:fs:483
    return binding.readFileUtf8(path, stringToFlags(options.flag));
                   ^

Error: ENOENT: no such file or directory, open 'C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\<img(?=[\s>\])'
    at readFileSync (node:fs:483:20)
    at file:///C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs:6:14
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5) {
  errno: -4058,
  code: 'ENOENT',
  syscall: 'open',
  path: 'C:\\Users\\gctom\\AppData\\Local\\Temp\\claude\\3d9b56797e0393eb\\1963480b-3e8e-46d9-9642-644e3c000666\\scratchpad\\verify-004\\repo\\<img(?=[\\s>\\])'
}

Node.js v24.21.0
exit code: 1
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article '<script(?=[\s>])' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html
node:fs:483
    return binding.readFileUtf8(path, stringToFlags(options.flag));
                   ^

Error: ENOENT: no such file or directory, open 'C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\repo\<script(?=[\s>])'
    at readFileSync (node:fs:483:20)
    at file:///C:/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs:6:14
    at ModuleJob.run (node:internal/modules/esm/module_job:561:25)
    at async node:internal/modules/esm/loader:647:26
    at async asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:101:5) {
  errno: -4058,
  code: 'ENOENT',
  syscall: 'open',
  path: 'C:\\Users\\gctom\\AppData\\Local\\Temp\\claude\\3d9b56797e0393eb\\1963480b-3e8e-46d9-9642-644e3c000666\\scratchpad\\verify-004\\repo\\<script(?=[\\s>])'
}

Node.js v24.21.0
exit code: 1
```

```
$ grep -o '<img[^>]*>' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html | sort | uniq -c
exit code: 1
```

```
$ grep -o '<script[^>]*>' /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html | sort | uniq -c
      1 <script src="main-5IJQCOJB.js" type="module">
      1 <script>
exit code: 0
```

(The two greps above count over the whole page DOM, not only the article.)

Article visible text (tags stripped, entities decoded):
```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs article-text /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html
Unsafe input
<script>alert(1)</script>
Inline: <img src=x onerror=alert(1)> stays text.
<img src=x onerror=alert(1)>
an image
[a script link](javascript:alert(1))
exit code: 0
```

Article inner HTML:
```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html '<article'
<article class="markdown-body"><h1 id="unsafe-input">Unsafe input</h1>
<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>
<p>Inline: &lt;img src=x onerror=alert(1)&gt; stays text.</p>
<p>&lt;img src=x onerror=alert(1)&gt;</p>
<p>an image</p>
<p>[a script link](javascript:alert(1))</p>
</article>
---
exit code: 0
```

## links.md view

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs article-hrefs /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html
<a href="/view/900/verification/round-2/report.md">  text: "verification/round-2/report.md"
<a href="/view/900/idea.md#triage">  text: "idea.md"
<a href="/files/900/verification/run-A/02-test.log">  text: "run log"
<a href="https://example.com/" target="_blank" rel="noopener noreferrer">  text: "example"
<a href="/view/900/links.md#links">  text: "section"
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs article-text /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html
Links

verification/round-2/report.md
idea.md
CLAUDE.md
run log
a directory
absolute
example
section
mail
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs element /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html '<article'
<article class="markdown-body"><h1 id="links">Links</h1>
<ul>
<li><a href="/view/900/verification/round-2/report.md">verification/round-2/report.md</a></li>
<li><a href="/view/900/idea.md#triage">idea.md</a></li>
<li>CLAUDE.md</li>
<li><a href="/files/900/verification/run-A/02-test.log">run log</a></li>
<li>a directory</li>
<li>absolute</li>
<li><a href="https://example.com/" target="_blank" rel="noopener noreferrer">example</a></li>
<li><a href="/view/900/links.md#links">section</a></li>
<li>mail</li>
</ul>
</article>
---
exit code: 0
```

## Retry of the two article counts

Slip: the first two `count-in-article` commands in the "unsafe.md view" section above passed the arguments in the wrong order (pattern before file), so node failed with ENOENT (exit code 1). They are re-run here with the correct order (file, then pattern). The whole-page `grep -o '<img[^>]*>'` above printed nothing and exited 1 (no match).

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html '<img(?=[\s>/])'
<img(?=[\s>/]) inside article: 0
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-unsafe.html '<script(?=[\s>])'
<script(?=[\s>]) inside article: 0
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html '<img(?=[\s>/])'
<img(?=[\s>/]) inside article: 0
exit code: 0
```

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/domtool.mjs count-in-article /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A/07-dom-view-900-links.html '<script(?=[\s>])'
<script(?=[\s>]) inside article: 0
exit code: 0
```

## CDP check for dialogs, console messages and exceptions

Script: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/cdp.mjs` (throwaway, outside the clone; copy saved as `11-cdp.mjs` in run-A). Mode `events` launches its own headless Chrome (throwaway profile, `--remote-debugging-port=0`), enables Page/Runtime/Log/Network, records `Page.javascriptDialogOpening` (dismissed if any), `Runtime.consoleAPICalled`, `Runtime.exceptionThrown`, `Log.entryAdded` and every request, then evaluates element counts in the live page. It closes its Chrome with `Browser.close`.

```
$ node /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/cdp.mjs events /c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004/run-A http://127.0.0.1:8765/view/900/unsafe.md http://127.0.0.1:8765/view/900/links.md
chrome PID started by this script: 5744; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004\chrome-prof\cdp-kUPvtg
browser: Chrome/158.0.8127.88

== http://127.0.0.1:8765/view/900/unsafe.md
{
  "title": "900/unsafe.md · Work items",
  "articleImg": 0,
  "articleScript": 0,
  "pageImg": 0,
  "pageScript": 2,
  "articleText": "Unsafe input\n\n<script>alert(1)</script>\n\nInline: <img src=x onerror=alert(1)> stays text.\n\n<img src=x onerror=alert(1)>\n\nan image\n\n[a script link](javascript:alert(1))"
}
events:
  REQUEST GET http://127.0.0.1:8765/view/900/unsafe.md
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/files/900/unsafe.md
  REQUEST GET http://127.0.0.1:8765/favicon.ico

== http://127.0.0.1:8765/view/900/links.md
{
  "title": "900/links.md · Work items",
  "articleImg": 0,
  "articleScript": 0,
  "pageImg": 0,
  "pageScript": 2,
  "articleText": "Links\nverification/round-2/report.md\nidea.md\nCLAUDE.md\nrun log\na directory\nabsolute\nexample\nsection\nmail"
}
events:
  REQUEST GET http://127.0.0.1:8765/view/900/links.md
  REQUEST GET http://127.0.0.1:8765/main-5IJQCOJB.js
  REQUEST GET http://127.0.0.1:8765/styles-3AN7ZIAV.css
  REQUEST GET http://127.0.0.1:8765/files/900/links.md

chrome PID 5744 still running after Browser.close: false
exit code: 0
```

## /api/work-items entry for 900

```
$ curl -s http://127.0.0.1:8765/api/work-items | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log("ids:",j.workItems.map(w=>w.id).join(","));console.log(JSON.stringify(j.workItems.find(w=>w.id==="900"),null,2))})'
ids: 001,002,003,004,900
{
  "id": "900",
  "title": "Verification fixture for unsafe and outside links",
  "stage": "5. Implementation",
  "nextActor": "verifier",
  "nextActorShort": "verifier",
  "note": null,
  "statusHref": "/files/900/status.md",
  "gates": [
    {
      "id": "spec-review",
      "name": "Spec review",
      "summary": {
        "text": "none",
        "href": null
      },
      "decisions": []
    },
    {
      "id": "code-review",
      "name": "Code review",
      "summary": {
        "text": "none",
        "href": null
      },
      "decisions": []
    },
    {
      "id": "verification",
      "name": "Verification",
      "summary": {
        "text": "none",
        "href": null
      },
      "decisions": []
    },
    {
      "id": "product-review",
      "name": "Product review",
      "summary": {
        "text": "none",
        "href": null
      },
      "decisions": []
    }
  ],
  "evidence": {
    "summary": {
      "text": "unknown",
      "href": null
    },
    "rows": []
  }
}
exit code: 0
```

## Clean-up

```
$ rm -r docs/work-items/900
exit code: 0
```

```
$ git status --porcelain
exit code: 0
```

