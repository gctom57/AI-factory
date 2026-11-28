# Step 9: Screenshots

`09-shots.mjs` (CDP, own headless Chrome): `Emulation.setEmulatedMedia prefers-color-scheme` light/dark, `Emulation.setDeviceMetricsOverride` for each size (deviceScaleFactor 1), viewport-sized `Page.captureScreenshot`. Each line also records matchMedia, body background/text colour and document widths/height.

cwd: `/c/Users/gctom/AppData/Local/Temp/claude/3d9b56797e0393eb/1963480b-3e8e-46d9-9642-644e3c000666/scratchpad/verify-004-v2/run-A`
```
$ MSYS_NO_PATHCONV=1 node 09-shots.mjs http://127.0.0.1:8765
chrome PID started by this script: 28452; profile: C:\Users\gctom\AppData\Local\Temp\claude\3d9b56797e0393eb\1963480b-3e8e-46d9-9642-644e3c000666\scratchpad\verify-004-v2\chrome-prof\cdp-gmgYME
browser: Chrome/158.0.8127.88
09-light-1366x900-overview.png  /  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":1366,"clientWidth":1366,"docHeight":900}
09-light-1366x900-wi-002.png  /work-items/002  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":1351,"clientWidth":1351,"docHeight":3732}
09-light-1366x2400-overview.png  /  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":1366,"clientWidth":1366,"docHeight":2400}
09-light-1366x2400-wi-002.png  /work-items/002  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":1351,"clientWidth":1351,"docHeight":3732}
09-light-1366x900-view-002-round2-report.png  /view/002/verification/round-2/report.md  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":1351,"clientWidth":1351,"docHeight":6128}
09-light-390x1600-overview.png  /  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":375,"clientWidth":375,"docHeight":1889}
09-light-390x1600-wi-002.png  /work-items/002  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":375,"clientWidth":375,"docHeight":5541}
09-light-800x1200-overview.png  /  {"dark":false,"bodyBg":"rgb(248, 248, 246)","bodyColor":"rgb(29, 29, 27)","docScrollWidth":800,"clientWidth":800,"docHeight":1200}
09-dark-1366x900-overview.png  /  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":1366,"clientWidth":1366,"docHeight":900}
09-dark-1366x900-wi-002.png  /work-items/002  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":1351,"clientWidth":1351,"docHeight":3732}
09-dark-1366x2400-overview.png  /  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":1366,"clientWidth":1366,"docHeight":2400}
09-dark-1366x2400-wi-002.png  /work-items/002  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":1351,"clientWidth":1351,"docHeight":3732}
09-dark-1366x900-view-002-round2-report.png  /view/002/verification/round-2/report.md  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":1351,"clientWidth":1351,"docHeight":6128}
09-dark-390x1600-overview.png  /  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":375,"clientWidth":375,"docHeight":1889}
09-dark-390x1600-wi-002.png  /work-items/002  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":375,"clientWidth":375,"docHeight":5541}
09-dark-800x1200-overview.png  /  {"dark":true,"bodyBg":"rgb(25, 25, 24)","bodyColor":"rgb(237, 237, 235)","docScrollWidth":800,"clientWidth":800,"docHeight":1200}
chrome PID 28452 still running after Browser.close: false
[full output also saved in 09-shots.log]
exit code: 0
```

## Notes
- 16 PNG files (8 views x light/dark). Light body: background rgb(248, 248, 246), text rgb(29, 29, 27). Dark body: background rgb(25, 25, 24), text rgb(237, 237, 235). matchMedia reported dark only in the dark pass.
- Document scrollWidth equals clientWidth in every shot (390-wide: 375/375 because of the 15 px scrollbar).
- Viewed by eye (two of them, not judged against criteria): in `09-light-390x1600-overview.png` the stage strip shows two rows of 4 stations and each item is a card; the station label "Implementation" appears cut at the right edge of its station ("Implementati"). In `09-dark-1366x900-overview.png` the "You" badge is light on dark, gate marks keep their shapes (tick, cross, outlined circle, dashed circle).
