# Work-item dashboard

A local dashboard for the work items under `docs/work-items/` and for the factory's settings.
It is an Angular single-page app served by a small Express 5 server (TypeScript).
The server listens on `127.0.0.1` only. Work items are read-only. The server writes in exactly two cases:
- Saving the Settings page writes `factory.config.json` at the repository root.
- The Settings page's **Clone** button runs `git clone` into a registered project's path.

Writes are accepted only from the dashboard's own page, which means:
- the Host is a loopback address,
- the Origin matches it,
- and the body is JSON.

So another website open in your browser can't trigger them.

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
- `/settings` - the project registry, the Jira poller settings and the poller's latest run
- `/work-items/<id>` - one work item (`NNN`, or a Jira key such as `BVS-123`)
- `/view/<path inside docs/work-items>` - a work-item file: Markdown rendered as HTML, other files as plain text, with a Raw link
- `/api/work-items` - JSON data behind the pages (`shared/api-types.ts`)
- `/api/config` - GET the settings with per-project checks (`ConfigResponse` in `shared/config.ts`); PUT saves them
- `/api/projects/<id>/clone` - POST clones a registered project that isn't on disk yet
- `/files/<path inside docs/work-items>` - read-only raw bytes of the work-item files

The UI uses its own small stylesheet (no UI library), system fonts and no icon font. It follows
the system light or dark setting. Markdown is rendered in the browser with markdown-it
(raw HTML disabled) and markdown-it-anchor.

After installation the dashboard works offline. Angular CLI analytics are disabled
in `angular.json`.

`ng serve` is not the supported way to run the dashboard; use `npm start`, which
builds the app and runs the server that serves it.

## Settings and the project registry

`factory.config.json` holds the project registry and the Jira poller settings. Validation lives in `shared/config.ts` and is shared by the server, the page and the poller.
- **Each project** has: ID, Jira project keys, local path, Git remote, default branch and description. The registry only says where each project is. How to build and test a project is documented in the project itself, and the order in which several projects' changes land is decided in each work item's spec.
- **For each project, the Settings page checks** that the path exists, is the root of a Git repository, that `origin` matches the registered remote, and that the default branch exists.
- **Credentials are never stored:** the page only shows whether `JIRA_API_TOKEN` and `JIRA_EMAIL` are set in the server's environment.

Work items whose ID is a Jira key show:
- their Jira link,
- the `## Projects` table from `status.md` (branch, commit, PR and state per project),
- and notices from the poller's `jira.json`.

See `tools/poller/README.md` for the poller itself.
