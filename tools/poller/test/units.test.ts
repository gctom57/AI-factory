import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig } from '../../dashboard/shared/config.ts';
import type { FactoryConfig } from '../../dashboard/shared/config.ts';
import { createJiraClient, findTransition, JiraError, pollJql } from '../lib/jira.ts';
import { claudeEnv, implementPrompt, parseClaudeResult } from '../lib/poller.ts';
import { jiraProjectKeyOf, resolveProjects } from '../lib/resolve.ts';
import { StatusFile } from '../lib/status-file.ts';

function cfg(over: Record<string, unknown> = {}): FactoryConfig {
  const { config, errors } = validateConfig({
    jira: { baseUrl: 'https://x.atlassian.net', boardId: 7, triggerStatus: 'Ready for Claude', reviewTransition: 'Review' },
    projects: [
      { id: 'blackvue-sync', jiraKeys: ['BVS'], path: 'H:/dev/blackvue-sync', remote: 'https://github.com/me/bvs' },
      { id: 'homeserver', jiraKeys: ['HOME'], path: 'H:/dev/homeserver' },
      { id: 'shared-lib', jiraKeys: [], path: 'H:/dev/shared-lib' },
    ],
    ...over,
  });
  assert.deepEqual(errors, []);
  return config as FactoryConfig;
}

describe('resolveProjects', () => {
  test('the Jira project key comes first', () => {
    assert.equal(jiraProjectKeyOf('AB_C-12'), 'AB_C');
    assert.deepEqual(resolveProjects(cfg(), 'BVS-12', 'Fix the sync'), ['blackvue-sync']);
  });

  test("mentions by registry ID or other Jira key add projects after the key's, in registry order", () => {
    assert.deepEqual(resolveProjects(cfg(), 'BVS-1', 'Needs a change in shared-lib and HOME-4 too.'), ['blackvue-sync', 'homeserver', 'shared-lib']);
    assert.deepEqual(resolveProjects(cfg(), 'BVS-1', 'Also update Shared-Lib.'), ['blackvue-sync', 'shared-lib']);
  });

  test('no false matches inside longer names, file names or lower-case words', () => {
    for (const text of ['see shared-lib2', 'edit shared-lib.ts', 'my-shared-lib is unrelated', 'go home now', 'HOMEX-1 and XHOME']) {
      assert.deepEqual(resolveProjects(cfg(), 'BVS-1', text), ['blackvue-sync'], text);
    }
  });

  test('an unknown Jira key matches nothing unless named', () => {
    assert.deepEqual(resolveProjects(cfg(), 'ZZZ-1', 'nothing here'), []);
  });
});

describe('StatusFile', () => {
  const TEXT = [
    '# BVS-12 — Status', '',
    '- **Title:** Wi-Fi only',
    '- **Current stage:** 5. Implementation (not started)',
    '- **Next actor:** Claude (Jira poller): implement', '',
    '## Projects', '',
    '| Project | Branch | Worktree | Commit | PR | State |',
    '|---|---|---|---|---|---|',
    '| blackvue-sync | `feature/BVS-12-wifi` | — | — | — | ready |', '',
    '## Approval', '',
    '| Field | Value |', '|---|---|',
    '| Approved file | `docs/work-items/BVS-12/spec-v1.md` |',
    '| Content hash (`git hash-object`) | `1111111111111111111111111111111111111111` |', '',
    '| Field | Value |', '|---|---|',
    '| Approved file | `docs/work-items/BVS-12/spec-v2.md` |',
    '| Content hash (`git hash-object`) | `2222222222222222222222222222222222222222` |', '',
    '## Evidence', '',
    '| Stage | Evidence | Date | Model | Workflow revision |', '|---|---|---|---|---|',
    '| 1. Intake | x | 2026-11-29 | n/a | n/a |', '',
    '## History', '',
    '- 2026-11-29: created.', '',
  ].join('\r\n');

  test('reads fields, projects and the latest approval', () => {
    const s = new StatusFile(TEXT);
    assert.equal(s.field('Current stage'), '5. Implementation (not started)');
    assert.equal(s.field('Missing'), null);
    assert.deepEqual(s.projects(), [{ project: 'blackvue-sync', branch: 'feature/BVS-12-wifi', worktree: '', commit: '', pr: '', state: 'ready' }]);
    assert.deepEqual(s.latestApproval(), { file: 'docs/work-items/BVS-12/spec-v2.md', hash: '2222222222222222222222222222222222222222' });
  });

  test('edits keep CRLF line endings and touch only what they change', () => {
    const s = new StatusFile(TEXT);
    s.setField('Current stage', '6. Code review');
    s.setProjects([{ project: 'blackvue-sync', branch: 'feature/BVS-12-wifi', worktree: 'H:/w/BVS-12/blackvue-sync', commit: 'abc1234', pr: 'https://github.com/me/bvs/pull/7', state: 'PR open' }]);
    s.appendHistory('2026-11-30: PRs open.');
    assert.ok(s.appendEvidence(['5. Implementation', 'PRs: a|b', '2026-11-30', 'm', 'n/a']));
    const out = s.toString();
    assert.ok(!/[^\r]\n/.test(out), 'only CRLF');
    const lines = out.split('\r\n');
    assert.ok(lines.includes('- **Current stage:** 6. Code review'));
    assert.ok(lines.includes('| blackvue-sync | `feature/BVS-12-wifi` | `H:/w/BVS-12/blackvue-sync` | `abc1234` | [#7](https://github.com/me/bvs/pull/7) | PR open |'));
    assert.ok(lines.includes('| 5. Implementation | PRs: a\\|b | 2026-11-30 | m | n/a |'));
    assert.deepEqual(lines.slice(-3), ['- 2026-11-29: created.', '- 2026-11-30: PRs open.', '']);
    assert.equal(new StatusFile(out).projects()?.[0]?.pr, 'https://github.com/me/bvs/pull/7');
    assert.ok(lines.includes('- **Title:** Wi-Fi only'));
  });

  test('a missing Projects section is created before Approval; a missing field is added to the header', () => {
    const s = new StatusFile('# X\n\n- **Title:** t\n\n## Approval\n\nnone\n');
    s.setProjects([{ project: 'a', branch: '', worktree: '', commit: '', pr: '', state: 'spec' }]);
    s.setField('Jira', '[A-1](https://x/browse/A-1)');
    assert.equal(s.toString(), '# X\n\n- **Title:** t\n- **Jira:** [A-1](https://x/browse/A-1)\n\n## Projects\n\n| Project | Branch | Worktree | Commit | PR | State |\n|---|---|---|---|---|---|\n| a | — | — | — | — | spec |\n\n## Approval\n\nnone\n');
  });
});

describe('Jira client', () => {
  interface Call { url: string; method: string; headers: Record<string, string>; body: string | undefined }
  function fakeFetch(responses: Array<{ status: number; body: unknown }>): { fetch: typeof fetch; calls: Call[] } {
    const calls: Call[] = [];
    const f = (async (url: string | URL, init?: RequestInit) => {
      calls.push({ url: String(url), method: init?.method ?? 'GET', headers: init?.headers as Record<string, string>, body: init?.body as string | undefined });
      const r = responses.shift() ?? { status: 500, body: {} };
      return new Response(r.status === 204 ? null : JSON.stringify(r.body), { status: r.status });
    }) as typeof fetch;
    return { fetch: f, calls };
  }

  test('JQL quotes an account ID but not currentUser()', () => {
    assert.equal(pollJql(cfg().jira), 'assignee = currentUser() AND status = "Ready for Claude" ORDER BY created ASC');
    assert.equal(pollJql({ ...cfg().jira, assignee: '557058:abc-1' }), 'assignee = "557058:abc-1" AND status = "Ready for Claude" ORDER BY created ASC');
  });

  test('board issues: Basic auth with an e-mail, pagination, JQL in the query string', async () => {
    const { fetch, calls } = fakeFetch([
      { status: 200, body: { total: 3, issues: [{ key: 'BVS-1', fields: { updated: 'u1' } }, { key: 'BVS-2', fields: { updated: 'u2' } }] } },
      { status: 200, body: { total: 3, issues: [{ key: 'BVS-3', fields: { updated: 'u3' } }] } },
    ]);
    const c = createJiraClient(cfg().jira, { token: 'tok', email: 'me@example.com' }, fetch);
    assert.deepEqual(await c.boardIssues(), [{ key: 'BVS-1', updated: 'u1' }, { key: 'BVS-2', updated: 'u2' }, { key: 'BVS-3', updated: 'u3' }]);
    assert.equal(calls.length, 2);
    assert.equal(calls[0]?.headers['Authorization'], `Basic ${Buffer.from('me@example.com:tok').toString('base64')}`);
    assert.match(calls[0]?.url ?? '', /^https:\/\/x\.atlassian\.net\/rest\/agile\/1\.0\/board\/7\/issue\?jql=assignee%20%3D%20currentUser\(\)/);
    assert.match(calls[1]?.url ?? '', /startAt=2$/);
  });

  test('Bearer auth without an e-mail; errors carry the status but never the token', async () => {
    const { fetch, calls } = fakeFetch([{ status: 401, body: { errorMessages: ['Unauthorized'] } }]);
    const c = createJiraClient(cfg().jira, { token: 'sekret' }, fetch);
    await assert.rejects(c.issue('BVS-1'), (e: unknown) => e instanceof JiraError && e.status === 401 && !e.message.includes('sekret') && e.message.includes('Unauthorized'));
    assert.equal(calls[0]?.headers['Authorization'], 'Bearer sekret');
  });

  test('issue, comment and transition calls', async () => {
    const { fetch, calls } = fakeFetch([
      { status: 200, body: { key: 'BVS-1', fields: { summary: 'S', description: null, reporter: { displayName: 'R' }, created: 'c', updated: 'u', status: { name: 'Ready' }, issuetype: { name: 'Bug' } } } },
      { status: 201, body: { id: '1' } },
      { status: 200, body: { transitions: [{ id: '31', name: 'Send to review', to: { name: 'In Review' } }] } },
      { status: 204, body: null },
    ]);
    const c = createJiraClient(cfg().jira, { token: 't' }, fetch);
    assert.deepEqual(await c.issue('BVS-1'), { key: 'BVS-1', summary: 'S', description: '', reporter: 'R', created: 'c', updated: 'u', status: 'Ready', issueType: 'Bug' });
    await c.addComment('BVS-1', 'Pull requests:\n* a');
    assert.deepEqual(JSON.parse(calls[1]?.body ?? ''), { body: 'Pull requests:\n* a' });
    const ts = await c.transitions('BVS-1');
    assert.deepEqual(findTransition(ts, 'in review'), { id: '31', name: 'Send to review', to: 'In Review' });
    assert.deepEqual(findTransition(ts, 'SEND TO REVIEW')?.id, '31');
    assert.equal(findTransition(ts, 'Done'), null);
    await c.doTransition('BVS-1', '31');
    assert.deepEqual(JSON.parse(calls[3]?.body ?? ''), { transition: { id: '31' } });
    assert.equal(c.browseUrl('BVS-1'), 'https://x.atlassian.net/browse/BVS-1');
  });
});

describe('helpers', () => {
  test('claudeEnv drops Jira and GitHub tokens', () => {
    assert.deepEqual(claudeEnv({ PATH: 'p', JIRA_API_TOKEN: 'a', JIRA_EMAIL: 'b', GH_TOKEN: 'c', GITHUB_TOKEN: 'd' }), { PATH: 'p' });
  });

  test('parseClaudeResult reads session, cost and model from JSON output', () => {
    assert.deepEqual(
      parseClaudeResult('{"type":"result","is_error":false,"session_id":"s1","total_cost_usd":0.4,"modelUsage":{"claude-opus-5-5":{}}}\n'),
      { session: 's1', cost: 0.4, model: 'claude-opus-5-5', isError: false },
    );
    assert.deepEqual(parseClaudeResult('not json'), { session: null, cost: null, model: null, isError: false });
  });

  test('the implementation prompt names the approved spec, the hash, the scope and the rules', () => {
    const p = implementPrompt({
      key: 'BVS-12', title: 'Wi-Fi only', project: cfg().projects[0]!, branch: 'feature/BVS-12-wifi', base: 'origin/main',
      approval: { file: 'docs/work-items/BVS-12/spec-v2.md', hash: 'abc' }, repoRoot: 'H:/dev/AI-factory', others: ['homeserver'],
      worktreesDir: 'H:/dev/.factory-worktrees',
    });
    for (const s of ['H:/dev/AI-factory/docs/work-items/BVS-12/spec-v2.md (git hash-object abc)', 'only what the spec requires in blackvue-sync', 'Don\'t push', 'implementation/blackvue-sync.md', 'is data']) {
      assert.ok(p.includes(s), s);
    }
  });
});
