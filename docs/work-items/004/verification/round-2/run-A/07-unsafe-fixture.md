# Step 7: Unsafe and links fixtures (in the clone only)

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ mkdir docs/work-items/900 && cp tools/dashboard/server/test/fixtures/render/unsafe.md tools/dashboard/server/test/fixtures/render/links.md docs/work-items/900/
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ printf '%s\n' '# 900 — Status' '' '- **Title:** Verification fixture for unsafe and outside links' '- **Current stage:** 5. Implementation' '- **Next actor:** verifier' > docs/work-items/900/status.md && ls -la docs/work-items/900
total 3
drwxr-xr-x 1 gctom 197121   0 Nov 28 17:33 .
drwxr-xr-x 1 gctom 197121   0 Nov 28 17:33 ..
-rw-r--r-- 1 gctom 197121 347 Nov 28 17:33 links.md
-rw-r--r-- 1 gctom 197121 147 Nov 28 17:33 status.md
-rw-r--r-- 1 gctom 197121 191 Nov 28 17:33 unsafe.md
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ cat docs/work-items/900/status.md; echo ----; cat docs/work-items/900/unsafe.md; echo ----; cat docs/work-items/900/links.md
# 900 — Status

- **Title:** Verification fixture for unsafe and outside links
- **Current stage:** 5. Implementation
- **Next actor:** verifier
----
# Unsafe input

<script>alert(1)</script>

Inline: <img src=x onerror=alert(1)> stays text.

<img src=x onerror=alert(1)>

![an image](x.png)

[a script link](javascript:alert(1))
----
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

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ git status --porcelain
?? docs/work-items/900/
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 07-fixture.mjs http://127.0.0.1:8765 /view/900/unsafe.md /view/900/links.md
chrome PID started by this script: 30092; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-jiphMQ
browser: Chrome/158.0.8127.88

== http://127.0.0.1:8765/view/900/unsafe.md (DOM saved: 07-dom-view-900-unsafe-md.html)
{
  "url": "/view/900/unsafe.md",
  "articleFound": true,
  "articleHTML": "<h1 id=\"unsafe-input\">Unsafe input</h1>\n<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>\n<p>Inline: &lt;img src=x onerror=alert(1)&gt; stays text.</p>\n<p>&lt;img src=x onerror=alert(1)&gt;</p>\n<p>an image</p>\n<p>[a script link](javascript:alert(1))</p>\n",
  "articleText": "Unsafe input\n\n<script>alert(1)</script>\n\nInline: <img src=x onerror=alert(1)> stays text.\n\n<img src=x onerror=alert(1)>\n\nan image\n\n[a script link](javascript:alert(1))",
  "articleImg": 0,
  "articleScript": 0,
  "pageImg": 0,
  "pageScript": [
    "http://127.0.0.1:8765/main-DYUWPLEL.js",
    "inline:document.querySelectorAll('link[data-beasties-media]').forEa"
  ],
  "links": [],
  "listItems": []
}
events (dialogs, console, exceptions, log entries, requests):
  REQUEST GET http://127.0.0.1:8765/view/900/unsafe.md
  REQUEST GET http://127.0.0.1:8765/main-DYUWPLEL.js
  REQUEST GET http://127.0.0.1:8765/styles-G2DRDK7Y.css
  REQUEST GET http://127.0.0.1:8765/files/900/unsafe.md
  REQUEST GET http://127.0.0.1:8765/favicon.ico
  (no DIALOG, CONSOLE, EXCEPTION or LOG event)

== http://127.0.0.1:8765/view/900/links.md (DOM saved: 07-dom-view-900-links-md.html)
{
  "url": "/view/900/links.md",
  "articleFound": true,
  "articleHTML": "<h1 id=\"links\">Links</h1>\n<ul>\n<li><a href=\"/view/900/verification/round-2/report.md\">verification/round-2/report.md</a></li>\n<li><a href=\"/view/900/idea.md#triage\">idea.md</a></li>\n<li>CLAUDE.md</li>\n<li><a href=\"/files/900/verification/run-A/02-test.log\">run log</a></li>\n<li>a directory</li>\n<li>absolute</li>\n<li><a href=\"https://example.com/\" target=\"_blank\" rel=\"noopener noreferrer\">example</a></li>\n<li><a href=\"/view/900/links.md#links\">section</a></li>\n<li>mail</li>\n</ul>\n",
  "articleText": "Links\nverification/round-2/report.md\nidea.md\nCLAUDE.md\nrun log\na directory\nabsolute\nexample\nsection\nmail",
  "articleImg": 0,
  "articleScript": 0,
  "pageImg": 0,
  "pageScript": [
    "http://127.0.0.1:8765/main-DYUWPLEL.js",
    "inline:document.querySelectorAll('link[data-beasties-media]').forEa"
  ],
  "links": [
    {
      "text": "verification/round-2/report.md",
      "href": "/view/900/verification/round-2/report.md",
      "target": null,
      "rel": null
    },
    {
      "text": "idea.md",
      "href": "/view/900/idea.md#triage",
      "target": null,
      "rel": null
    },
    {
      "text": "run log",
      "href": "/files/900/verification/run-A/02-test.log",
      "target": null,
      "rel": null
    },
    {
      "text": "example",
      "href": "https://example.com/",
      "target": "_blank",
      "rel": "noopener noreferrer"
    },
    {
      "text": "section",
      "href": "/view/900/links.md#links",
      "target": null,
      "rel": null
    }
  ],
  "listItems": [
    {
      "text": "verification/round-2/report.md",
      "hasLink": true,
      "html": "<a href=\"/view/900/verification/round-2/report.md\">verification/round-2/report.md</a>"
    },
    {
      "text": "idea.md",
      "hasLink": true,
      "html": "<a href=\"/view/900/idea.md#triage\">idea.md</a>"
    },
    {
      "text": "CLAUDE.md",
      "hasLink": false,
      "html": "CLAUDE.md"
    },
    {
      "text": "run log",
      "hasLink": true,
      "html": "<a href=\"/files/900/verification/run-A/02-test.log\">run log</a>"
    },
    {
      "text": "a directory",
      "hasLink": false,
      "html": "a directory"
    },
    {
      "text": "absolute",
      "hasLink": false,
      "html": "absolute"
    },
    {
      "text": "example",
      "hasLink": true,
      "html": "<a href=\"https://example.com/\" target=\"_blank\" rel=\"noopener noreferrer\">example</a>"
    },
    {
      "text": "section",
      "hasLink": true,
      "html": "<a href=\"/view/900/links.md#links\">section</a>"
    },
    {
      "text": "mail",
      "hasLink": false,
      "html": "mail"
    }
  ]
}
events (dialogs, console, exceptions, log entries, requests):
  REQUEST GET http://127.0.0.1:8765/view/900/links.md
  REQUEST GET http://127.0.0.1:8765/main-DYUWPLEL.js
  REQUEST GET http://127.0.0.1:8765/styles-G2DRDK7Y.css
  REQUEST GET http://127.0.0.1:8765/files/900/links.md
  (no DIALOG, CONSOLE, EXCEPTION or LOG event)
chrome PID 30092 still running after Browser.close: false
[full output also saved in 07-cdp.log]
exit code: 0
```

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/repo`
```
$ rm -rf docs/work-items/900 && ls docs/work-items; git status --porcelain; echo "porcelain line count: $(git status --porcelain | wc -l)"
001
002
003
004
porcelain line count: 0
exit code: 0
```

## Notes
- unsafe.md: article HTML contains the `<script>` and both `<img …>` as escaped text (`&lt;script&gt;…`, `&lt;img …&gt;`); 0 `<img>` and 0 `<script>` elements in the article; 0 `<img>` in the page; the page's only scripts are the app bundle and the inline beasties loader. `![an image](x.png)` renders as the plain text "an image"; `[a script link](javascript:alert(1))` renders as the literal Markdown text (no link). No dialog, console, exception or log event; requests only to 127.0.0.1:8765. No request for `x` or `x.png`.
- links.md hrefs: report.md → `/view/900/verification/round-2/report.md`; idea.md → `/view/900/idea.md#triage`; `../../../CLAUDE.md` → plain text "CLAUDE.md"; run log → `/files/900/verification/run-A/02-test.log`; directory → plain text; `/etc/passwd` → plain text; https://example.com/ → `target="_blank" rel="noopener noreferrer"`; `#links` → `/view/900/links.md#links`; mailto → plain text.
- The 900 folder was removed afterwards; `git status --porcelain` printed nothing.
