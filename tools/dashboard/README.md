# Work-item dashboard

A local, read-only dashboard for the work items under `docs/work-items/`.
It is an Angular single-page app served by a small Express 5 server (TypeScript).
The server listens on `127.0.0.1` only and never writes to the repository.

Run these commands from the repository root.

```
npm install --prefix tools/dashboard              # once; needs the network
npm start --prefix tools/dashboard                # builds, then prints "Dashboard at http://127.0.0.1:8765/"; Ctrl+C stops it
npm start --prefix tools/dashboard -- --port 9000 # use another port
npm test --prefix tools/dashboard                 # server tests
```

Served addresses:

- `/` - work-item overview
- `/work-items/NNN` - one work item
- `/api/work-items` - JSON data behind the pages (`shared/api-types.ts`)
- `/files/<path inside docs/work-items>` - read-only access to the work-item files

After installation the dashboard works offline. Angular CLI analytics are disabled
in `angular.json`.

`ng serve` is not the supported way to run the dashboard; use `npm start`, which
builds the app and runs the server that serves it.
