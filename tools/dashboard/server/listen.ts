// Port parsing and HTTP listen helpers for the dashboard server.
import http from 'node:http';
import net from 'node:net';

export const DEFAULT_PORT = 8765;
export const HOST = '127.0.0.1';

export function parsePort(argv: string[]): number {
  let raw: string | undefined;
  let given = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] as string;
    if (arg === '--port') {
      given = true;
      raw = argv[i + 1];
      break;
    }
    if (arg.startsWith('--port=')) {
      given = true;
      raw = arg.slice('--port='.length);
      break;
    }
  }
  if (!given) return DEFAULT_PORT;
  if (raw !== undefined && /^\d+$/.test(raw)) {
    const n = Number(raw);
    if (n >= 1 && n <= 65535) return n;
  }
  throw new Error(`Invalid --port value: ${raw ?? '(missing)'}; use a number from 1 to 65535`);
}

export function portInUseMessage(port: number): string {
  return `Port ${port} is in use; try --port <another port>`;
}

/** True only if a TCP connection to host:port succeeds within timeoutMs. */
export function isPortAnswering(
  port: number,
  host: string = HOST,
  timeoutMs = 500,
): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host });
    let settled = false;
    const finish = (answering: boolean): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(answering);
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
}

export function startServer(
  listener: http.RequestListener,
  port: number,
  host: string = HOST,
): Promise<http.Server> {
  return new Promise((resolve, reject) => {
    const server = http.createServer(listener);
    const onError = (err: Error): void => reject(err);
    server.once('error', onError);
    server.once('listening', () => {
      server.off('error', onError);
      resolve(server);
    });
    server.listen(port, host);
  });
}
