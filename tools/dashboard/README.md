# Work-item dashboard

A local, read-only dashboard for the work items under `docs/work-items/`.
It is an Angular single-page app served by a small Express 5 server (TypeScript).
The server listens on `127.0.0.1` only and never writes to the repository.

Run these commands from the repository root.

```
npm install --prefix tools/dashboard              # once; needs the network
npm start --prefix tools/dashboard                # builds, then prints "Dashboard at http://127.0.0.1:8765/"; Ctrl+C stops it
npm start --prefix tools/dashboard -- --port 9000 # use another port
npm test --prefix tools/dashboard                 # server and shared-module tests
npm run check:ui --prefix tools/dashboard         # builds, then checks the pages in headless Chrome (axe-core WCAG 2.2 AA in light and dark, filters, cards at 390px, gate anchors, local-only requests); set CHROME_PATH if Chrome is elsewhere
```

Served addresses:

- `/` - work-item overview
- `/work-items/NNN` - one work item
- `/view/<path inside docs/work-items>` - a work-item file: Markdown rendered as HTML, other files as plain text, with a Raw link
- `/api/work-items` - JSON data behind the pages (`shared/api-types.ts`)
- `/files/<path inside docs/work-items>` - read-only raw bytes of the work-item files

The UI uses its own small stylesheet (no UI library), system fonts and no icon font. It follows
the system light or dark setting. Markdown is rendered in the browser with markdown-it
(raw HTML disabled) and markdown-it-anchor.

After installation the dashboard works offline. Angular CLI analytics are disabled
in `angular.json`.

`ng serve` is not the supported way to run the dashboard; use `npm start`, which
builds the app and runs the server that serves it.
