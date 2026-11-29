// End-to-end runs of pollOnce against a fake Jira, a fake Claude and fake git/gh, in a temporary factory repository.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validateConfig } from '../../dashboard/shared/config.ts';
import type { FactoryConfig, JiraRecord } from '../../dashboard/shared/config.ts';
import type { RunOptions, RunResult, Runner } from '../../dashboard/server/factory-config.ts';
import type { BoardIssue, IssueDetails, JiraApi, Transition } from '../lib/jira.ts';
import { pollOnce } from '../lib/poller.ts';
import type { PollerDeps } from '../lib/poller.ts';

const KEY = 'APP-1';
const SPEC_HASH = 'a'.repeat(40);

class FakeJira implements JiraApi {
  board: BoardIssue[] = [];
  details = new Map<string, IssueDetails>();
  comments: Array<{ key: string; body: string }> = [];
  moves: Array<{ key: string; id: string }> = [];
  failComment = false;
  transitionList: Transition[] = [{ id: '31', name: 'Start review', to: 'Review' }];
  async boardIssues() { return this.board; }
  async issue(key: string) {
    const d = this.details.get(key);
    if (!d) throw new Error(`no issue ${key}`);
    return d;
  }
  async addComment(key: string, body: string) {
    if (this.failComment) throw new Error('HTTP 503');
    this.comments.push({ key, body });
  }
  async transitions() { return this.transitionList; }
  async doTransition(key: string, id: string) { this.moves.push({ key, id }); }
  browseUrl(key: string) { return `https://x.atlassian.net/browse/${key}`; }
}

interface Call { cmd: string; args: string[]; opts: RunOptions }

describe('pollOnce', () => {
  let root: string;
  let clones: string;
  let config: FactoryConfig;
  let jira: FakeJira;
  let calls: Call[];
  let claudeFails = false;

  const item = (...p: string[]): string => path.join(root, 'docs', 'work-items', KEY, ...p);
  const record = async (): Promise<JiraRecord> => JSON.parse(await readFile(item('jira.json'), 'utf8')) as JiraRecord;
  const status = async (): Promise<string> => readFile(item('status.md'), 'utf8');

  /** Plays /spec (intake), the implementing agent, git and gh. */
  const runner: Runner = async (cmd, args, opts = {}): Promise<RunResult> => {
    calls.push({ cmd, args, opts });
    const ok = (stdout = ''): RunResult => ({ code: 0, stdout, stderr: '' });
    if (cmd === 'claude') {
      if (claudeFails) return { code: 1, stdout: '', stderr: 'model overloaded' };
      if (args[1] === `/spec ${KEY} intake`) {
        await writeFile(item('idea.md'), '# idea\n');
        await writeFile(item('spec-v1.md'), '# spec\n');
        await writeFile(item('status.md'), [
          `# ${KEY} — Status`, '',
          '- **Title:** Export as CSV',
          `- **Jira:** [${KEY}](https://x.atlassian.net/browse/${KEY})`,
          '- **Current stage:** 4. Spec review',
          '- **Next actor:** requester', '',
          '## Projects', '',
          '| Project | Branch | Worktree | Commit | PR | State |',
          '|---|---|---|---|---|---|',
          '| lib | — | — | — | — | spec |',
          '| app | — | — | — | — | spec |', '',
          '## Approval', '', 'none', '',
          '## Evidence', '',
          '| Stage | Evidence | Date | Model | Workflow revision |',
          '|---|---|---|---|---|',
          '| 1. Intake | [idea.md](idea.md) | 2026-11-29 | n/a | n/a |', '',
          '## History', '',
          '- 2026-11-29: work item created with /spec.', '',
        ].join('\n'));
        return ok('{"type":"result","is_error":false,"session_id":"sess-intake","total_cost_usd":0.12}');
      }
      return ok('{"type":"result","is_error":false,"session_id":"sess-impl","total_cost_usd":1.5,"modelUsage":{"claude-opus-5-5":{}}}');
    }
    if (cmd === 'git') {
      if (args[0] === 'hash-object') return ok(`${SPEC_HASH}\n`);
      if (args[0] === 'worktree') {
        await mkdir((args[2] === '-b' ? args[4] : args[2]) as string, { recursive: true });
        return ok();
      }
      if (args[0] === 'rev-list') return ok(opts.cwd?.endsWith('lib') ? '0\n' : '2\n');
      if (args[0] === 'rev-parse') return ok('abc1234\n');
      return ok();
    }
    if (cmd === 'gh') {
      if (args[1] === 'view') return { code: 1, stdout: '', stderr: 'no pull requests found' };
      return ok('https://github.com/me/app/pull/7\n');
    }
    return { code: null, stdout: '', stderr: `unexpected ${cmd}` };
  };

  const deps = (over: Partial<PollerDeps> = {}): PollerDeps => ({
    repoRoot: root, config, jira, runner, now: () => new Date('2026-11-29T10:00:00Z'),
    env: { PATH: 'x', JIRA_API_TOKEN: 'secret', JIRA_EMAIL: 'me@example.com' }, log: () => undefined, ...over,
  });

  before(async () => {
    root = await mkdtemp(path.join(os.tmpdir(), 'poller-'));
    clones = path.join(root, 'clones');
    await mkdir(path.join(root, 'docs', 'work-items'), { recursive: true });
    const v = validateConfig({
      jira: { baseUrl: 'https://x.atlassian.net', boardId: 1, triggerStatus: 'Ready', reviewTransition: 'Review' },
      automation: { worktreesDir: path.join(root, 'wt') },
      projects: [
        { id: 'app', jiraKeys: ['APP'], path: path.join(clones, 'app'), remote: 'https://github.com/me/app' },
        { id: 'lib', jiraKeys: [], path: path.join(clones, 'lib'), remote: 'https://github.com/me/lib' },
      ],
    });
    assert.deepEqual(v.errors, []);
    config = v.config as FactoryConfig;
    jira = new FakeJira();
    calls = [];
    jira.board = [{ key: KEY, updated: 'u1' }];
    jira.details.set(KEY, { key: KEY, summary: 'Export as CSV', description: 'Needs a lib change too.', reporter: 'Rep', created: 'c', updated: 'u1', status: 'Ready', issueType: 'Story' });
  });
  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  test('a new ticket is recorded and waits for the missing clones; nothing runs', async () => {
    const s = await pollOnce(deps());
    assert.deepEqual(s.errors, []);
    const r = await record();
    assert.deepEqual(r.projects, ['app', 'lib'], "the Jira key's project, then the one the ticket names");
    assert.equal(r.intake.state, 'waiting-clone');
    assert.match(r.intake.detail, /clone app into .*clone lib into/);
    assert.equal(r.description, 'Needs a lib change too.');
    assert.equal(calls.length, 0);
  });

  test('once cloned, /spec intake runs without Jira credentials and with read access to the clones', async () => {
    await mkdir(path.join(clones, 'app'), { recursive: true });
    await mkdir(path.join(clones, 'lib'), { recursive: true });
    const s = await pollOnce(deps());
    assert.deepEqual(s.errors, []);
    const claude = calls.filter((c) => c.cmd === 'claude');
    assert.equal(claude.length, 1);
    const c = claude[0] as Call;
    assert.equal(c.args[1], `/spec ${KEY} intake`);
    assert.equal(c.opts.cwd, root);
    assert.deepEqual(c.opts.env, { PATH: 'x' });
    assert.ok(c.args.includes(`Edit(docs/work-items/${KEY}/**)`));
    assert.ok(!c.args.includes('Edit'), 'no blanket Edit during intake');
    assert.deepEqual(c.args.slice(c.args.indexOf('--add-dir') + 1), [path.join(clones, 'app'), path.join(clones, 'lib')]);
    assert.equal((await record()).intake.state, 'done');
    assert.match(await status(), /Jira poller: intake ran `\/spec APP-1 intake` unattended \(Claude session `sess-intake`, cost \$0\.12\)/);
  });

  test('nothing happens while the spec is in review', async () => {
    calls = [];
    const s = await pollOnce(deps());
    assert.deepEqual(s, { actions: [], errors: [] });
    assert.equal(calls.length, 0);
  });

  test("after approval: worktrees in the spec's order (Projects table: lib, then app), PR only where there are commits, then one comment and one transition", async () => {
    // What `/spec APP-1 approve v1` leaves behind.
    let st = await status();
    st = st.replace('- **Current stage:** 4. Spec review', '- **Current stage:** 5. Implementation (not started)')
      .replace('| lib | — | — | — | — | spec |', '| lib | `feature/APP-1-csv` | — | — | — | ready |')
      .replace('| app | — | — | — | — | spec |', '| app | `feature/APP-1-csv` | — | — | — | ready |')
      .replace('## Approval\n\nnone\n', `## Approval\n\n| Field | Value |\n|---|---|\n| Approved file | \`docs/work-items/${KEY}/spec-v1.md\` |\n| Content hash (\`git hash-object\`) | \`${SPEC_HASH}\` |\n`);
    await writeFile(item('status.md'), st);
    calls = [];
    const s = await pollOnce(deps());
    assert.deepEqual(s.errors, []);

    const claude = calls.filter((c) => c.cmd === 'claude');
    assert.deepEqual(claude.map((c) => c.opts.cwd), [path.join(root, 'wt', KEY, 'lib'), path.join(root, 'wt', KEY, 'app')]);
    for (const c of claude) {
      assert.deepEqual(c.opts.env, { PATH: 'x' });
      assert.ok(c.args.includes('Bash(git push:*)'), 'push denied to the agent');
    }
    const pushes = calls.filter((c) => c.cmd === 'git' && c.args[0] === 'push');
    assert.deepEqual(pushes.map((c) => c.opts.cwd), [path.join(root, 'wt', KEY, 'app')], 'lib had no commits: no push');
    const create = calls.find((c) => c.cmd === 'gh' && c.args[1] === 'create') as Call;
    assert.deepEqual(create.args.slice(0, 9), ['pr', 'create', '--base', 'main', '--head', 'feature/APP-1-csv', '--title', `${KEY}: Export as CSV`, '--body-file']);

    assert.deepEqual(jira.comments, [{ key: KEY, body: 'Pull requests:\n* app: https://github.com/me/app/pull/7' }]);
    assert.deepEqual(jira.moves, [{ key: KEY, id: '31' }]);
    const r = await record();
    assert.equal(r.implementation?.state, 'done');
    assert.equal(r.transition?.name, 'Start review (→ Review)');
    const out = await status();
    assert.match(out, /- \*\*Current stage:\*\* 6\. Code review/);
    assert.match(out, /\| lib \| `feature\/APP-1-csv` \| `[^`]+lib` \| — \| — \| no changes \|/);
    assert.match(out, /\| app \| `feature\/APP-1-csv` \| `[^`]+app` \| `abc1234` \| \[#7\]\(https:\/\/github\.com\/me\/app\/pull\/7\) \| PR open \|/);
    assert.match(out, /\| 5\. Implementation \| PRs: app https:\/\/github\.com\/me\/app\/pull\/7; runs: .* \| 2026-11-29 \| claude-opus-5-5 \| n\/a \(Jira poller\) \|/);
    assert.match(out, /record each with `\/gate APP-1 code-review <commit> <feedback>`/);
  });

  test('later runs never comment or transition twice; leaving the board after the transition pauses nothing', async () => {
    calls = [];
    jira.board = [];
    const s = await pollOnce(deps());
    assert.deepEqual(s, { actions: [], errors: [] });
    assert.equal(jira.comments.length, 1);
    assert.equal(jira.moves.length, 1);
    assert.equal((await record()).flags.leftQueryAt, undefined);
  });
});

describe('pollOnce: failures and pauses', () => {
  let root: string;
  let config: FactoryConfig;
  let jira: FakeJira;

  before(async () => {
    root = await mkdtemp(path.join(os.tmpdir(), 'poller-f-'));
    await mkdir(path.join(root, 'clones', 'app'), { recursive: true });
    const v = validateConfig({
      jira: { baseUrl: 'https://x.atlassian.net', boardId: 1, triggerStatus: 'Ready', reviewTransition: 'Review' },
      automation: { worktreesDir: path.join(root, 'wt') },
      projects: [{ id: 'app', jiraKeys: ['APP'], path: path.join(root, 'clones', 'app'), remote: 'https://github.com/me/app' }],
    });
    config = v.config as FactoryConfig;
    jira = new FakeJira();
  });
  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  const dir = (key: string): string => path.join(root, 'docs', 'work-items', key);
  const rec = async (key: string): Promise<JiraRecord> => JSON.parse(await readFile(path.join(dir(key), 'jira.json'), 'utf8')) as JiraRecord;
  const deps = (runner: Runner, over: Partial<PollerDeps> = {}): PollerDeps => ({
    repoRoot: root, config, jira, runner, now: () => new Date('2026-11-30T10:00:00Z'), env: {}, log: () => undefined, ...over,
  });

  test('a failed intake is recorded and not retried until --retry', async () => {
    jira.board = [{ key: 'APP-2', updated: 'u1' }];
    jira.details.set('APP-2', { key: 'APP-2', summary: 's', description: '', reporter: '', created: '', updated: 'u1', status: '', issueType: '' });
    let runs = 0;
    const failing: Runner = async () => {
      runs++;
      return { code: 1, stdout: '', stderr: 'boom' };
    };
    const s1 = await pollOnce(deps(failing));
    assert.equal(s1.errors.length, 1);
    assert.match(s1.errors[0] ?? '', /--retry APP-2/);
    assert.equal((await rec('APP-2')).intake.state, 'failed');
    await pollOnce(deps(failing));
    assert.equal(runs, 1, 'not retried automatically');
    await pollOnce(deps(failing, { retry: ['APP-2'] }));
    assert.equal(runs, 2, 'retried on request');
  });

  test('a ticket edited in Jira after intake is flagged once; leaving the board pauses it', async () => {
    await mkdir(dir('APP-3'), { recursive: true });
    const r: JiraRecord = {
      key: 'APP-3', url: 'u', summary: 's', snapshotUpdated: 'u1', projects: ['app'],
      intake: { state: 'done', at: 'x', detail: '' }, flags: {},
    };
    await writeFile(path.join(dir('APP-3'), 'jira.json'), JSON.stringify(r));
    jira.board = [{ key: 'APP-3', updated: 'u2' }];
    const never: Runner = async () => assert.fail('nothing should run');
    const s = await pollOnce(deps(never));
    assert.ok(s.actions.some((a) => a.includes('APP-3: ticket changed in Jira')));
    assert.equal((await rec('APP-3')).flags.changedInJiraAt, '2026-11-30T10:00:00.000Z');
    jira.board = [];
    const s2 = await pollOnce(deps(never));
    assert.ok(s2.actions.some((a) => a.includes('APP-3: left the polled board')));
    assert.ok((await rec('APP-3')).flags.leftQueryAt);
  });

  test('a failing Jira comment is recorded and retried on the next run; the transition waits for it', async () => {
    await mkdir(dir('APP-4'), { recursive: true });
    await writeFile(path.join(dir('APP-4'), 'status.md'), [
      '# APP-4', '', '- **Title:** t', '- **Current stage:** 5. Implementation', '- **Next actor:** x', '',
      '## Projects', '', '| Project | Branch | Worktree | Commit | PR | State |', '|---|---|---|---|---|---|',
      '| app | `feature/APP-4-t` | — | `abc1234` | [#9](https://github.com/me/app/pull/9) | PR open |', '',
      '## History', '', '- 2026-11-29: x', '',
    ].join('\n'));
    const r: JiraRecord = {
      key: 'APP-4', url: 'u', summary: 's', snapshotUpdated: 'u1', projects: ['app'],
      intake: { state: 'done', at: 'x', detail: '' }, implementation: { state: 'done', at: 'x', detail: '' }, flags: {},
    };
    await writeFile(path.join(dir('APP-4'), 'jira.json'), JSON.stringify(r));
    jira.board = [{ key: 'APP-4', updated: 'u1' }];
    jira.failComment = true;
    const never: Runner = async () => assert.fail('nothing should run');
    const s1 = await pollOnce(deps(never));
    assert.ok(s1.errors.some((e) => e.includes("APP-4: couldn't comment the PR links: HTTP 503")));
    assert.equal(jira.moves.length, 0);
    assert.ok((await rec('APP-4')).flags.lastError);
    jira.failComment = false;
    const s2 = await pollOnce(deps(never));
    assert.deepEqual(s2.errors, []);
    assert.equal(jira.comments.filter((c) => c.key === 'APP-4').length, 1);
    assert.deepEqual(jira.moves, [{ key: 'APP-4', id: '31' }]);
    const after2 = await rec('APP-4');
    assert.equal(after2.flags.lastError, undefined);
    assert.match(await readFile(path.join(dir('APP-4'), 'status.md'), 'utf8'), /Current stage:\*\* 6\. Code review/);
  });

  test('an unknown review transition is reported with the available ones', async () => {
    await mkdir(dir('APP-5'), { recursive: true });
    await writeFile(path.join(dir('APP-5'), 'status.md'), [
      '# APP-5', '', '- **Current stage:** 5. Implementation', '',
      '## Projects', '', '| Project | Branch | Worktree | Commit | PR | State |', '|---|---|---|---|---|---|',
      '| app | `b` | — | `abc1234` | [#10](https://github.com/me/app/pull/10) | PR open |', '',
    ].join('\n'));
    await writeFile(path.join(dir('APP-5'), 'jira.json'), JSON.stringify({
      key: 'APP-5', url: 'u', summary: 's', snapshotUpdated: 'u1', projects: ['app'],
      intake: { state: 'done', at: 'x', detail: '' }, implementation: { state: 'done', at: 'x', detail: '' }, flags: {},
    }));
    jira.board = [{ key: 'APP-5', updated: 'u1' }];
    jira.transitionList = [{ id: '11', name: 'Done', to: 'Done' }];
    const never: Runner = async () => assert.fail('nothing should run');
    const s = await pollOnce(deps(never));
    assert.ok(s.errors.some((e) => e.includes('no transition named "Review"') && e.includes('Done (→ Done)')));
    assert.ok(existsSync(path.join(dir('APP-5'), 'jira.json')));
    assert.ok((await rec('APP-5')).prComment, 'the comment went out; only the transition is pending');
  });

  test("the poller's own comment does not count as a change in Jira (no review transition configured)", async () => {
    await mkdir(dir('APP-6'), { recursive: true });
    await writeFile(path.join(dir('APP-6'), 'jira.json'), JSON.stringify({
      key: 'APP-6', url: 'u', summary: 's', snapshotUpdated: 'u1', projects: ['app'],
      intake: { state: 'done', at: 'x', detail: '' }, implementation: { state: 'done', at: 'x', detail: '' },
      prComment: { at: 'x', links: ['app: https://github.com/me/app/pull/11'] }, flags: {},
    }));
    jira.board = [{ key: 'APP-6', updated: 'u-after-our-comment' }];
    const never: Runner = async () => assert.fail('nothing should run');
    const s = await pollOnce(deps(never, { config: { ...config, jira: { ...config.jira, reviewTransition: '' } } }));
    assert.deepEqual(s.actions.filter((a) => a.startsWith('APP-6')), []);
    assert.deepEqual(s.errors, []);
    assert.equal((await rec('APP-6')).flags.changedInJiraAt, undefined);
  });

  test('--dry-run reads Jira but writes and runs nothing', async () => {
    jira.board = [{ key: 'APP-9', updated: 'u' }];
    const never: Runner = async () => assert.fail('nothing should run');
    const s = await pollOnce(deps(never, { dryRun: true }));
    assert.ok(s.actions.includes('APP-9: would be taken in'));
    assert.ok(!existsSync(dir('APP-9')));
  });
});
