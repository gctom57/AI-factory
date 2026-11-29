import { describe, before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fsp from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import {
  compareWorkItemIds, defaultConfig, jiraFlags, validateConfig, WORK_ITEM_ID_RE,
} from '../../shared/config.ts';
import type { ConfigResponse, FactoryConfig, JiraRecord } from '../../shared/config.ts';
import { createApp } from '../app.ts';
import { checkProject, cloneProject, CloneError, normalizeRemote, readConfigFile } from '../factory-config.ts';
import type { Runner } from '../factory-config.ts';
import { startServer } from '../listen.ts';

function project(over: Record<string, unknown> = {}): Record<string, unknown> {
  return { id: 'app', jiraKeys: ['APP'], path: 'H:/dev/app', remote: 'https://github.com/me/app', defaultBranch: 'main', ...over };
}

describe('validateConfig', () => {
  test('an empty object gives the defaults', () => {
    const { config, errors } = validateConfig({});
    assert.deepEqual(errors, []);
    assert.deepEqual(config, defaultConfig());
  });

  test('normalizes: trims text, upper-cases Jira keys, strips the base URL slash, accepts a numeric board string', () => {
    const { config, errors } = validateConfig({
      jira: { baseUrl: ' https://x.atlassian.net/ ', boardId: '42', triggerStatus: ' Ready ' },
      projects: [project({ jiraKeys: ['app', 'core'], id: ' app ' })],
    });
    assert.deepEqual(errors, []);
    assert.equal(config?.jira.baseUrl, 'https://x.atlassian.net');
    assert.equal(config?.jira.boardId, 42);
    assert.equal(config?.jira.triggerStatus, 'Ready');
    assert.deepEqual(config?.projects[0]?.jiraKeys, ['APP', 'CORE']);
    assert.equal(config?.projects[0]?.id, 'app');
  });

  test('reports each bad field with its path', () => {
    const { config, errors } = validateConfig({
      jira: { baseUrl: 'atlassian.net/x', boardId: -1, assignee: 'a"b', triggerStatus: 'x"y', pollMinutes: 0 },
      automation: { worktreesDir: 'relative/dir', intake: 'yes' },
      projects: [
        project({ id: 'Bad Id', path: 'relative', remote: '--upload-pack=x', defaultBranch: '-x', jiraKeys: ['1A'] }),
      ],
    });
    assert.equal(config, null);
    const paths = errors.map((e) => e.path).sort();
    assert.deepEqual(paths, [
      'automation.intake', 'automation.worktreesDir',
      'jira.assignee', 'jira.baseUrl', 'jira.boardId', 'jira.pollMinutes', 'jira.triggerStatus',
      'projects[0].defaultBranch', 'projects[0].id', 'projects[0].jiraKeys[0]', 'projects[0].path', 'projects[0].remote',
    ]);
  });

  test('rejects duplicate IDs and paths (paths compared case- and slash-insensitively)', () => {
    const { errors } = validateConfig({
      projects: [project(), project({ path: 'h:\\dev\\APP\\' }), project({ id: 'other', path: 'H:/dev/other' }), project({ id: 'other', path: 'H:/dev/x' })],
    });
    assert.deepEqual(errors.map((e) => e.path), ['projects[1].id', 'projects[1].path', 'projects[3].id']);
  });

  test('fields the registry no longer has (test command, dependencies) are ignored and dropped', () => {
    const { config, errors } = validateConfig({ projects: [project({ testCommand: 'npm test', dependsOn: ['ghost'] })] });
    assert.deepEqual(errors, []);
    assert.deepEqual(Object.keys(config?.projects[0] ?? {}).sort(), ['defaultBranch', 'description', 'id', 'jiraKeys', 'path', 'remote']);
  });

  test('rejects non-objects and a wrong version', () => {
    assert.equal(validateConfig([]).errors[0]?.message, 'must be a JSON object');
    assert.equal(validateConfig({ version: 2 }).errors[0]?.path, 'version');
  });

  test('accepts ssh and scp-style remotes and an empty remote', () => {
    for (const remote of ['git@github.com:me/app.git', 'ssh://git@host/me/app', '']) {
      assert.deepEqual(validateConfig({ projects: [project({ remote })] }).errors, [], remote);
    }
  });
});

describe('registry helpers', () => {
  test('work-item IDs: three digits or a Jira key; factory items sort first', () => {
    for (const id of ['001', 'BVS-1', 'AB_2-1234']) assert.ok(WORK_ITEM_ID_RE.test(id), id);
    for (const id of ['01', '0001', 'bvs-1', 'B-1', 'BVS-', 'BVS-1a', '.BVS-1']) assert.ok(!WORK_ITEM_ID_RE.test(id), id);
    assert.deepEqual(['BVS-10', 'APP-2', '002', 'BVS-9', '001'].sort(compareWorkItemIds), ['001', '002', 'APP-2', 'BVS-9', 'BVS-10']);
  });

  test('normalizeRemote treats https, scp-style and .git variants of one repo as equal', () => {
    const a = normalizeRemote('https://github.com/Me/App.git');
    assert.equal(a, 'github.com/Me/App');
    assert.equal(normalizeRemote('git@GitHub.com:Me/App.git'), a);
    assert.equal(normalizeRemote('ssh://git@github.com/Me/App/'), a);
    assert.notEqual(normalizeRemote('https://github.com/me/app'), a);
  });

  test('jiraFlags describes waiting, failures, Jira changes and errors', () => {
    const r: JiraRecord = {
      key: 'APP-1', url: 'https://x/browse/APP-1', summary: 's', snapshotUpdated: '2026-11-01T00:00:00.000+0000',
      projects: ['app'],
      intake: { state: 'waiting-clone', at: '2026-11-29T10:00:00Z', detail: 'clone app (H:/dev/app) from the dashboard' },
      implementation: { state: 'failed', at: '2026-11-30T10:00:00Z', detail: 'claude exited with code 1' },
      flags: { changedInJiraAt: '2026-11-30T11:00:00Z', leftQueryAt: '2026-11-30T12:00:00Z', lastError: { at: '2026-11-30T13:00:00Z', message: 'HTTP 401' } },
    };
    assert.deepEqual(jiraFlags(r), [
      'Intake waits for you: clone app (H:/dev/app) from the dashboard',
      'Implementation failed on 2026-11-30: claude exited with code 1',
      'Ticket changed in Jira after intake (noticed 2026-11-30); the work item still follows the original snapshot',
      'Ticket left the polled board, assignee or status (noticed 2026-11-30); automation paused',
      'Poller error on 2026-11-30: HTTP 401',
    ]);
    assert.equal(jiraFlags({ ...r, transition: { at: 'x', name: 'Review' } }).some((f) => f.includes('left the polled')), false);
  });
});

describe('checkProject and cloneProject', () => {
  let root: string;
  before(async () => {
    root = await fsp.mkdtemp(path.join(os.tmpdir(), 'factory-cfg-'));
  });
  after(async () => {
    await fsp.rm(root, { recursive: true, force: true });
  });

  const git = (cwd: string, ...args: string[]): void => {
    execFileSync('git', args, { cwd, stdio: 'ignore' });
  };

  test('a missing folder asks for a clone', async () => {
    const { config } = validateConfig({ projects: [project({ path: path.join(root, 'missing') })] });
    const c = await checkProject(config!.projects[0]!);
    assert.equal(c.pathExists, false);
    assert.deepEqual(c.problems, ['not on this computer: clone it']);
  });

  test('a real clone: repository, remote and branch are checked', async () => {
    const repo = path.join(root, 'repo');
    await fsp.mkdir(repo);
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--allow-empty', '-m', 'c1');
    git(repo, 'remote', 'add', 'origin', 'git@github.com:me/app.git');
    const ok = validateConfig({ projects: [project({ path: repo })] }).config!.projects[0]!;
    const c = await checkProject(ok);
    assert.deepEqual(c, {
      pathExists: true, isGitRepo: true, actualRemote: 'git@github.com:me/app.git', remoteMatches: true, branchExists: true, problems: [],
    });
    const wrong = validateConfig({ projects: [project({ path: repo, remote: 'https://github.com/me/other', defaultBranch: 'dev' })] }).config!.projects[0]!;
    const w = await checkProject(wrong);
    assert.equal(w.remoteMatches, false);
    assert.equal(w.branchExists, false);
    assert.equal(w.problems.length, 2);
    const sub = path.join(repo, 'sub');
    await fsp.mkdir(sub);
    const inner = await checkProject(validateConfig({ projects: [project({ path: sub })] }).config!.projects[0]!);
    assert.deepEqual(inner.problems, ['the folder is inside another Git repository, not the root of one']);
  });

  test('cloneProject refuses a non-empty folder and runs git clone with -- otherwise', async () => {
    const full = path.join(root, 'full');
    await fsp.mkdir(full);
    await fsp.writeFile(path.join(full, 'x'), 'x');
    const calls: string[][] = [];
    const fake: Runner = async (cmd, args) => {
      calls.push([cmd, ...args]);
      return { code: 0, stdout: '', stderr: '' };
    };
    await assert.rejects(
      cloneProject(validateConfig({ projects: [project({ path: full })] }).config!.projects[0]!, fake),
      (e: unknown) => e instanceof CloneError && e.status === 409,
    );
    const target = path.join(root, 'new', 'app');
    await cloneProject(validateConfig({ projects: [project({ path: target })] }).config!.projects[0]!, fake);
    assert.deepEqual(calls, [['git', 'clone', '--', 'https://github.com/me/app', target]]);
    await assert.rejects(
      cloneProject(validateConfig({ projects: [project({ path: target, remote: '' })] }).config!.projects[0]!, fake),
      (e: unknown) => e instanceof CloneError && e.status === 400,
    );
  });
});

interface Res { status: number; headers: http.IncomingHttpHeaders; body: string }

function request(port: number, method: string, reqPath: string, opts: { body?: string; headers?: Record<string, string> } = {}): Promise<Res> {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: opts.headers }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c: string) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body }));
    });
    req.on('error', reject);
    if (opts.body !== undefined) req.write(opts.body);
    req.end();
  });
}

describe('config API', () => {
  let root: string;
  let server: http.Server;
  let port: number;
  let cloned: string[][];

  before(async () => {
    root = await fsp.mkdtemp(path.join(os.tmpdir(), 'factory-api-'));
    await fsp.mkdir(path.join(root, 'docs', 'work-items'), { recursive: true });
    cloned = [];
    const runner: Runner = async (cmd, args) => {
      if (args[0] === 'clone') {
        cloned.push([cmd, ...args]);
        return { code: 0, stdout: '', stderr: '' };
      }
      return { code: 128, stdout: '', stderr: 'not a git repository' };
    };
    server = await startServer(
      createApp({
        workItemsDir: path.join(root, 'docs', 'work-items'), appDir: path.join(root, 'none'), repoRoot: root,
        runner, env: { JIRA_API_TOKEN: 'secret' },
      }),
      0,
    );
    port = (server.address() as AddressInfo).port;
  });
  after(async () => {
    server.closeAllConnections();
    await new Promise((r) => server.close(r));
    await fsp.rm(root, { recursive: true, force: true });
  });

  const writeHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json', Origin: `http://127.0.0.1:${port}`,
  });

  test('GET /api/config without a file: defaults, credentials presence only, no secret', async () => {
    const res = await request(port, 'GET', '/api/config');
    assert.equal(res.status, 200);
    const body = JSON.parse(res.body) as ConfigResponse;
    assert.equal(body.exists, false);
    assert.deepEqual(body.config, defaultConfig());
    assert.deepEqual(body.credentials, { token: true, email: false });
    assert.equal(body.worktreesDir, path.join(path.dirname(root), '.factory-worktrees'));
    assert.equal(body.lastRun, null);
    assert.ok(!res.body.includes('secret'));
  });

  test('PUT /api/config refuses requests that do not come from the dashboard page, and writes nothing', async () => {
    const body = JSON.stringify(defaultConfig());
    const cases: Array<[string, Record<string, string>]> = [
      ['no Origin', { 'Content-Type': 'application/json' }],
      ['foreign Origin', { 'Content-Type': 'application/json', Origin: 'https://evil.example' }],
      ['form body', { 'Content-Type': 'text/plain', Origin: `http://127.0.0.1:${port}` }],
      ['rebinding Host', { 'Content-Type': 'application/json', Origin: `http://evil.example:${port}`, Host: `evil.example:${port}` }],
    ];
    for (const [name, headers] of cases) {
      const res = await request(port, 'PUT', '/api/config', { body, headers });
      assert.equal(res.status, 403, name);
    }
    await assert.rejects(fsp.stat(path.join(root, 'factory.config.json')));
  });

  test('other methods stay refused (OPTIONS preflight, PUT elsewhere, POST to config)', async () => {
    assert.equal((await request(port, 'OPTIONS', '/api/config', { headers: writeHeaders() })).status, 405);
    assert.equal((await request(port, 'POST', '/api/config', { body: '{}', headers: writeHeaders() })).status, 405);
    assert.equal((await request(port, 'PUT', '/api/work-items', { body: '{}', headers: writeHeaders() })).status, 405);
    assert.equal((await request(port, 'DELETE', '/api/projects/app/clone', { headers: writeHeaders() })).status, 405);
  });

  test('PUT /api/config with problems answers 400 with the field errors and writes nothing', async () => {
    const res = await request(port, 'PUT', '/api/config', {
      body: JSON.stringify({ projects: [project({ path: 'relative' })] }), headers: writeHeaders(),
    });
    assert.equal(res.status, 400);
    assert.deepEqual((JSON.parse(res.body) as { errors: Array<{ path: string }> }).errors.map((e) => e.path), ['projects[0].path']);
    await assert.rejects(fsp.stat(path.join(root, 'factory.config.json')));
  });

  test('a valid PUT saves normalized JSON that GET then returns, with per-project checks', async () => {
    const appPath = path.join(root, 'clones', 'app');
    const cfg: FactoryConfig = {
      ...defaultConfig(),
      jira: { ...defaultConfig().jira, baseUrl: 'https://x.atlassian.net/', boardId: 7, triggerStatus: 'Ready for Claude' },
      projects: [{ id: 'app', jiraKeys: ['app'], path: appPath, remote: 'https://github.com/me/app', defaultBranch: 'main', description: '' }],
    };
    const res = await request(port, 'PUT', '/api/config', { body: JSON.stringify(cfg), headers: writeHeaders() });
    assert.equal(res.status, 200, res.body);
    const saved = await readConfigFile(path.join(root, 'factory.config.json'));
    assert.deepEqual(saved.errors, []);
    assert.equal(saved.config.jira.baseUrl, 'https://x.atlassian.net');
    assert.deepEqual(saved.config.projects[0]?.jiraKeys, ['APP']);
    const got = JSON.parse((await request(port, 'GET', '/api/config')).body) as ConfigResponse;
    assert.equal(got.exists, true);
    assert.equal(got.checks['app']?.pathExists, false);
  });

  test('POST /api/projects/:id/clone clones a registered project and 404s an unknown one', async () => {
    const res = await request(port, 'POST', '/api/projects/app/clone', { body: '{}', headers: writeHeaders() });
    assert.equal(res.status, 200, res.body);
    assert.deepEqual(cloned, [['git', 'clone', '--', 'https://github.com/me/app', path.join(root, 'clones', 'app')]]);
    const missing = await request(port, 'POST', '/api/projects/ghost/clone', { body: '{}', headers: writeHeaders() });
    assert.equal(missing.status, 404);
    const forged = await request(port, 'POST', '/api/projects/app/clone', { body: '{}', headers: { 'Content-Type': 'application/json' } });
    assert.equal(forged.status, 403);
    assert.equal(cloned.length, 1);
  });

  test('an invalid file on disk is reported, and the defaults are shown', async () => {
    await fsp.writeFile(path.join(root, 'factory.config.json'), '{ not json');
    const got = JSON.parse((await request(port, 'GET', '/api/config')).body) as ConfigResponse;
    assert.equal(got.exists, true);
    assert.match(got.errors[0]?.message ?? '', /isn't valid JSON/);
    assert.deepEqual(got.config, defaultConfig());
  });
});
