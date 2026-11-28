import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import fsp from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import { createApp, resolveInside } from '../app.ts';
import { startServer } from '../listen.ts';

const REPORT = Buffer.from('line 1\r\nné → ok\r\n', 'utf8');
const STATUS = [
  '# Work item 002: test',
  '',
  '- **Title:** Test item',
  '- **Current stage:** 4. Spec review',
  '- **Next actor:** requester.',
  '',
  '## Evidence',
  '',
  '| Stage | Evidence | Date | Model | Workflow revision |',
  '|---|---|---|---|---|',
  '| 4. Spec review | [report](verification/round-2/report.md) | 2026-11-27 | claude | rev1 |',
  '',
].join('\n');
const INDEX_HTML = '<!doctype html><title>t</title><app-root></app-root>';

interface RawResponse {
  status: number;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

function rawRequest(port: number, method: string, reqPath: string): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('error', reject);
      res.on('end', () => {
        resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function snapshot(dir: string): Promise<string[]> {
  const out: string[] = [];
  const walk = async (d: string): Promise<void> => {
    for (const e of await fsp.readdir(d, { withFileTypes: true })) {
      const full = path.join(d, e.name);
      const st = await fsp.stat(full);
      out.push(`${path.relative(dir, full)} ${st.isDirectory() ? 'dir' : st.size} ${st.mtimeMs}`);
      if (e.isDirectory()) await walk(full);
    }
  };
  await walk(dir);
  return out.sort();
}

function firstLanIPv4(): string | null {
  for (const infos of Object.values(os.networkInterfaces())) {
    for (const info of infos ?? []) {
      if (info.family === 'IPv4' && !info.internal) return info.address;
    }
  }
  return null;
}

describe('dashboard app', () => {
  let root: string;
  let workItemsDir: string;
  let appDir: string;
  let server: http.Server;
  let port: number;
  let noBuildServer: http.Server;
  let noBuildPort: number;

  before(async () => {
    root = await fsp.mkdtemp(path.join(os.tmpdir(), 'dashboard-app-'));
    workItemsDir = path.join(root, 'work-items');
    appDir = path.join(root, 'app');
    await fsp.writeFile(path.join(root, 'CLAUDE.md'), 'OUTSIDE-SECRET');
    await fsp.mkdir(path.join(workItemsDir, '002', 'verification', 'round-2'), { recursive: true });
    await fsp.writeFile(path.join(workItemsDir, '002', 'status.md'), STATUS);
    await fsp.writeFile(path.join(workItemsDir, '002', 'spec-v1.md'), '# Spec v1\n');
    await fsp.writeFile(
      path.join(workItemsDir, '002', 'verification', 'round-2', 'report.md'),
      REPORT,
    );
    await fsp.mkdir(appDir, { recursive: true });
    await fsp.writeFile(path.join(appDir, 'index.html'), INDEX_HTML);
    await fsp.writeFile(path.join(appDir, 'main.js'), 'console.log(1)');

    server = await startServer(createApp({ workItemsDir, appDir }), 0);
    port = (server.address() as AddressInfo).port;
    noBuildServer = await startServer(
      createApp({ workItemsDir, appDir: path.join(root, 'does-not-exist') }),
      0,
    );
    noBuildPort = (noBuildServer.address() as AddressInfo).port;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await new Promise<void>((resolve) => noBuildServer.close(() => resolve()));
    await fsp.rm(root, { recursive: true, force: true });
  });

  test('GET /api/work-items returns the payload without caching', async () => {
    const res = await rawRequest(port, 'GET', '/api/work-items');
    assert.equal(res.status, 200);
    assert.match(String(res.headers['content-type']), /application\/json/);
    assert.equal(res.headers['cache-control'], 'no-store');
    const body = JSON.parse(res.body.toString('utf8')) as {
      readAt: string;
      workItems: Array<{ id: string }>;
    };
    assert.deepEqual(
      body.workItems.map((w) => w.id),
      ['002'],
    );
    assert.match(body.readAt, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });

  test('readAt uses the injected clock', async () => {
    const dated = await startServer(
      createApp({ workItemsDir, appDir, now: () => new Date(2026, 0, 5, 9, 7) }),
      0,
    );
    try {
      const datedPort = (dated.address() as AddressInfo).port;
      const res = await rawRequest(datedPort, 'GET', '/api/work-items');
      const body = JSON.parse(res.body.toString('utf8')) as { readAt: string };
      assert.equal(body.readAt, '2026-01-05 09:07');
    } finally {
      await new Promise<void>((resolve) => dated.close(() => resolve()));
    }
  });

  test('API reads fresh data on every request', async () => {
    const statusPath = path.join(workItemsDir, '002', 'status.md');
    const original = await fsp.readFile(statusPath, 'utf8');
    try {
      await fsp.writeFile(
        statusPath,
        original.replace('4. Spec review', '5. Implementation (not started)'),
      );
      const res = await rawRequest(port, 'GET', '/api/work-items');
      const body = JSON.parse(res.body.toString('utf8')) as { workItems: Array<{ stage: string }> };
      assert.equal(body.workItems[0]?.stage, '5. Implementation (not started)');
    } finally {
      await fsp.writeFile(statusPath, original);
    }
  });

  test('GET /files serves raw bytes as text/plain', async () => {
    const res = await rawRequest(port, 'GET', '/files/002/verification/round-2/report.md');
    assert.equal(res.status, 200);
    assert.equal(res.headers['content-type'], 'text/plain; charset=utf-8');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.deepEqual(res.body, REPORT);
  });

  const traversalPaths: Array<[string, string | (() => string)]> = [
    ['/files/../CLAUDE.md', '/files/../CLAUDE.md'],
    ['/files/../../CLAUDE.md', '/files/../../CLAUDE.md'],
    ['/files/%2e%2e/CLAUDE.md', '/files/%2e%2e/CLAUDE.md'],
    ['/files/%2E%2E%2FCLAUDE.md', '/files/%2E%2E%2FCLAUDE.md'],
    ['/files/..%5CCLAUDE.md', '/files/..%5CCLAUDE.md'],
    ['/files/..\\CLAUDE.md (raw backslash)', '/files/..\\CLAUDE.md'],
    ['/files/002/..%2F..%2FCLAUDE.md', '/files/002/..%2F..%2FCLAUDE.md'],
    ['/files/.%2e/CLAUDE.md', '/files/.%2e/CLAUDE.md'],
    [
      '/files/ + encoded absolute path',
      () => '/files/' + encodeURIComponent(path.join(root, 'CLAUDE.md')),
    ],
    ['/files/002/%00status.md', '/files/002/%00status.md'],
    ['/files//CLAUDE.md', '/files//CLAUDE.md'],
    ['/files/002/', '/files/002/'],
    ['/files/002', '/files/002'],
    ['/files/', '/files/'],
    ['/../CLAUDE.md', '/../CLAUDE.md'],
    ['/%2e%2e/CLAUDE.md', '/%2e%2e/CLAUDE.md'],
    ['/files/002/missing.md', '/files/002/missing.md'],
  ];
  for (const [name, reqPathOf] of traversalPaths) {
    test(`traversal is refused: ${name}`, async () => {
      const res = await rawRequest(
        port,
        'GET',
        typeof reqPathOf === 'function' ? reqPathOf() : reqPathOf,
      );
      assert.equal(res.status, 404);
      assert.equal(res.body.toString('utf8').includes('OUTSIDE-SECRET'), false);
    });
  }

  test('non-GET methods are refused with 405 and nothing is written', async () => {
    const before = await snapshot(workItemsDir);
    const cases: Array<[string, string]> = [
      ['POST', '/api/work-items'],
      ['PUT', '/api/work-items'],
      ['DELETE', '/api/work-items'],
      ['PATCH', '/api/work-items'],
      ['HEAD', '/api/work-items'],
      ['OPTIONS', '/api/work-items'],
      ['POST', '/files/002/status.md'],
    ];
    for (const [method, reqPath] of cases) {
      const res = await rawRequest(port, method, reqPath);
      assert.equal(res.status, 405, `${method} ${reqPath}`);
      assert.equal(res.headers['allow'], 'GET', `${method} ${reqPath}`);
    }
    const after = await snapshot(workItemsDir);
    assert.deepEqual(after, before);
  });

  test('SPA routes serve index.html', async () => {
    const index = await fsp.readFile(path.join(appDir, 'index.html'));
    for (const reqPath of [
      '/',
      '/work-items/002',
      '/view/002/verification/round-2/report.md',
      '/view/002/status.md',
      '/view/..%2F..%2FCLAUDE.md',
    ]) {
      const res = await rawRequest(port, 'GET', reqPath);
      assert.equal(res.status, 200, reqPath);
      assert.deepEqual(res.body, index, reqPath);
      assert.equal(res.headers['cache-control'], 'no-cache');
      assert.match(String(res.headers['content-type']), /text\/html/);
    }
  });

  test('unknown paths are 404', async () => {
    for (const reqPath of ['/work-items/002/extra', '/nope', '/api/nope', '/view']) {
      const res = await rawRequest(port, 'GET', reqPath);
      assert.equal(res.status, 404, reqPath);
    }
  });

  test('build assets are served with a JavaScript content type', async () => {
    const res = await rawRequest(port, 'GET', '/main.js');
    assert.equal(res.status, 200);
    assert.match(String(res.headers['content-type']), /javascript/);
    assert.equal(res.body.toString('utf8'), 'console.log(1)');
  });

  test('GET / is 404 when the app is not built', async () => {
    const res = await rawRequest(noBuildPort, 'GET', '/');
    assert.equal(res.status, 404);
    assert.match(res.body.toString('utf8'), /isn't built yet/);
  });

  test('server binds to 127.0.0.1 only', async (t) => {
    assert.equal((server.address() as AddressInfo).address, '127.0.0.1');
    const lan = firstLanIPv4();
    if (lan === null) {
      t.skip('no non-internal IPv4 interface');
      return;
    }
    await new Promise<void>((resolve, reject) => {
      const sock = net.connect({ host: lan, port });
      const timer = setTimeout(() => {
        sock.destroy();
        reject(new Error(`no error from ${lan}:${port} within 10 s`));
      }, 10_000);
      sock.once('error', () => {
        clearTimeout(timer);
        sock.destroy();
        resolve();
      });
      sock.once('connect', () => {
        clearTimeout(timer);
        sock.destroy();
        reject(new Error(`unexpectedly connected to ${lan}:${port}`));
      });
    });
  });

  test('resolveInside returns the real path of a file inside the root', async () => {
    const expected = await fsp.realpath(path.join(workItemsDir, '002', 'spec-v1.md'));
    assert.equal(await resolveInside(workItemsDir, '/002/spec-v1.md'), expected);
  });

  test('resolveInside rejects a parent-directory segment', async () => {
    assert.equal(await resolveInside(workItemsDir, '/../CLAUDE.md'), null);
  });

  test('resolveInside rejects a missing root', async () => {
    assert.equal(await resolveInside(path.join(root, 'missing-root'), '/a.md'), null);
  });
});
