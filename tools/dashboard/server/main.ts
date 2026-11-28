// CLI entry: node server/main.ts [--port N]. Serves the read-only work-item dashboard on 127.0.0.1.
import path from 'node:path';
import { createApp } from './app.ts';
import { HOST, isPortAnswering, parsePort, portInUseMessage, startServer } from './listen.ts';

const dashboardDir = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(dashboardDir, '..', '..');
const workItemsDir = path.join(repoRoot, 'docs', 'work-items');
const appDir = path.join(dashboardDir, 'dist', 'dashboard', 'browser');

function fail(message: string): void {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

async function main(): Promise<void> {
  let port: number;
  try {
    port = parsePort(process.argv.slice(2));
  } catch (err) {
    fail((err as Error).message);
    return;
  }

  // On Windows, binding 127.0.0.1 can succeed while another program listens on ::/0.0.0.0,
  // so check whether something already answers on the port.
  if (await isPortAnswering(port)) {
    fail(portInUseMessage(port));
    return;
  }

  let server;
  try {
    server = await startServer(createApp({ workItemsDir, appDir }), port);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'EADDRINUSE') {
      fail(portInUseMessage(port));
    } else if (code === 'EACCES') {
      fail(`Port ${port} can't be used (permission denied); try --port <another port>`);
    } else {
      fail((err as Error).message);
    }
    return;
  }

  process.stdout.write(`Dashboard at http://${HOST}:${port}/\n`);

  process.once('SIGINT', () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  });
}

await main();
