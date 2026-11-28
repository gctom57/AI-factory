import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { parsePort, portInUseMessage } from '../listen.ts';

const MAIN = path.resolve(import.meta.dirname, '..', 'main.ts');
const REPO = path.resolve(import.meta.dirname, '../../../..');
const TEST_TIMEOUT_MS = 20_000;

function spawnMain(args: string[]): {
  child: ChildProcess;
  output: () => string;
  exited: Promise<number | null>;
} {
  const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', MAIN, ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let out = '';
  child.stdout?.on('data', (d: Buffer) => (out += d.toString('utf8')));
  child.stderr?.on('data', (d: Buffer) => (out += d.toString('utf8')));
  const exited = new Promise<number | null>((resolve) =>
    child.once('exit', (code) => resolve(code)),
  );
  return { child, output: () => out, exited };
}

function listenOn(host?: string): Promise<{ server: net.Server; port: number }> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen({ port: 0, host }, () => {
      resolve({ server, port: (server.address() as AddressInfo).port });
    });
  });
}

function closeServer(server: net.Server): Promise<void> {
  return new Promise((resolve) => server.close(() => resolve()));
}

async function freePort(): Promise<number> {
  const { server, port } = await listenOn('127.0.0.1');
  await closeServer(server);
  return port;
}

function canConnect(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const sock = net.connect({ host: '127.0.0.1', port });
    sock.once('connect', () => {
      sock.destroy();
      resolve(true);
    });
    sock.once('error', () => {
      sock.destroy();
      resolve(false);
    });
  });
}

function httpGet(port: number, reqPath: string): Promise<{ status: number; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: '127.0.0.1', port, path: reqPath }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('error', reject);
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
  });
}

async function waitForLine(
  child: ChildProcess,
  output: () => string,
  line: string,
  timeoutMs: number,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!output().includes(line)) {
    if (child.exitCode !== null)
      throw new Error(`child exited early (${child.exitCode}): ${output()}`);
    if (Date.now() > deadline) throw new Error(`timed out waiting for "${line}": ${output()}`);
    await new Promise((r) => setTimeout(r, 50));
  }
}

describe('parsePort', () => {
  test('defaults to 8765', () => {
    assert.equal(parsePort([]), 8765);
  });

  test('accepts --port N', () => {
    assert.equal(parsePort(['--port', '9000']), 9000);
  });

  test('accepts --port=N', () => {
    assert.equal(parsePort(['--port=9001']), 9001);
  });

  for (const argv of [['--port', 'abc'], ['--port', '0'], ['--port', '70000'], ['--port']]) {
    test(`rejects ${JSON.stringify(argv)}`, () => {
      assert.throws(() => parsePort(argv), /Invalid --port value/);
    });
  }

  test('error names the raw value or (missing)', () => {
    assert.throws(() => parsePort(['--port', 'abc']), {
      message: 'Invalid --port value: abc; use a number from 1 to 65535',
    });
    assert.throws(() => parsePort(['--port']), {
      message: 'Invalid --port value: (missing); use a number from 1 to 65535',
    });
  });
});

describe('portInUseMessage', () => {
  test('formats the message', () => {
    assert.equal(portInUseMessage(8765), 'Port 8765 is in use; try --port <another port>');
  });
});

describe('main CLI', () => {
  for (const host of [undefined, '127.0.0.1']) {
    test(
      `port in use (blocker host ${host ?? 'default'}) exits non-zero with message`,
      { timeout: TEST_TIMEOUT_MS },
      async () => {
        const { server, port } = await listenOn(host);
        try {
          const { output, exited } = spawnMain(['--port', String(port)]);
          const code = await exited;
          assert.notEqual(code, 0);
          assert.ok(output().includes(portInUseMessage(port)), output());
        } finally {
          await closeServer(server);
        }
      },
    );
  }

  test('invalid port exits 1 with message', { timeout: TEST_TIMEOUT_MS }, async () => {
    const { output, exited } = spawnMain(['--port', 'abc']);
    const code = await exited;
    assert.equal(code, 1);
    assert.ok(output().includes('Invalid --port value'), output());
  });

  test('serves the real repo, then stops on SIGINT', { timeout: TEST_TIMEOUT_MS }, async () => {
    const port = await freePort();
    const { child, output, exited } = spawnMain(['--port', String(port)]);
    try {
      await waitForLine(child, output, `Dashboard at http://127.0.0.1:${port}/`, 15_000);

      const api = await httpGet(port, '/api/work-items');
      assert.equal(api.status, 200);
      const ids = (
        JSON.parse(api.body.toString('utf8')) as { workItems: Array<{ id: string }> }
      ).workItems.map((w) => w.id);
      const wanted = ids.filter((id) => ['001', '002', '003'].includes(id));
      assert.deepEqual(wanted, ['001', '002', '003']);
      assert.deepEqual(ids, [...ids].sort());

      const file = await httpGet(port, '/files/002/verification/round-2/report.md');
      assert.equal(file.status, 200);
      const expected = fs.readFileSync(
        path.join(REPO, 'docs', 'work-items', '002', 'verification', 'round-2', 'report.md'),
      );
      assert.deepEqual(file.body, expected);
    } finally {
      child.kill();
      await exited;
    }
    assert.equal(await canConnect(port), false);
  });
});
