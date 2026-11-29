// Minimal Jira REST client: list a board's matching issues, read one issue, comment, transition.
// Works with Jira Cloud (e-mail + API token, Basic auth) and Data Center (personal access token, Bearer).
// Uses REST API v2 so descriptions and comments are plain text (wiki markup) on both.
import type { JiraConfig } from '../../dashboard/shared/config.ts';

export interface BoardIssue {
  key: string;
  updated: string;
}

export interface IssueDetails {
  key: string;
  summary: string;
  description: string;
  reporter: string;
  created: string;
  updated: string;
  status: string;
  issueType: string;
}

export interface Transition {
  id: string;
  name: string;
  to: string;
}

/** What the poller needs from Jira; faked in tests. */
export interface JiraApi {
  boardIssues(): Promise<BoardIssue[]>;
  issue(key: string): Promise<IssueDetails>;
  addComment(key: string, body: string): Promise<void>;
  transitions(key: string): Promise<Transition[]>;
  doTransition(key: string, transitionId: string): Promise<void>;
  browseUrl(key: string): string;
}

export class JiraError extends Error {
  readonly status: number | null;
  constructor(status: number | null, message: string) {
    super(message);
    this.status = status;
  }
}

export interface JiraCredentials {
  token: string;
  /** Jira Cloud account e-mail; when absent the token is sent as a Bearer token (Data Center PAT). */
  email?: string;
}

/** JQL for the poller's query. Values were validated (no quotes or backslashes) when the config was saved. */
export function pollJql(c: JiraConfig): string {
  const assignee = c.assignee === 'currentUser()' ? 'currentUser()' : `"${c.assignee}"`;
  return `assignee = ${assignee} AND status = "${c.triggerStatus}" ORDER BY created ASC`;
}

function text(v: unknown): string {
  return typeof v === 'string' ? v : '';
}

export function createJiraClient(c: JiraConfig, creds: JiraCredentials, fetchImpl: typeof fetch = fetch): JiraApi {
  if (c.baseUrl === '' || c.boardId === null) throw new JiraError(null, 'Jira isn\'t configured (site address and board ID)');
  const base = c.baseUrl;
  const auth = creds.email
    ? `Basic ${Buffer.from(`${creds.email}:${creds.token}`).toString('base64')}`
    : `Bearer ${creds.token}`;

  async function call(method: string, path: string, body?: unknown): Promise<unknown> {
    let res: Response;
    try {
      res = await fetchImpl(base + path, {
        method,
        headers: {
          Authorization: auth,
          Accept: 'application/json',
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30_000),
      });
    } catch (e) {
      throw new JiraError(null, `${method} ${path}: ${(e as Error).message}`);
    }
    if (!res.ok) {
      let detail = '';
      try {
        const j = (await res.json()) as { errorMessages?: unknown; message?: unknown };
        detail = Array.isArray(j.errorMessages) ? j.errorMessages.join('; ') : text(j.message);
      } catch {
        detail = '';
      }
      throw new JiraError(res.status, `${method} ${path}: HTTP ${res.status}${detail ? ` (${detail.slice(0, 200)})` : ''}`);
    }
    if (res.status === 204) return null;
    const raw = await res.text();
    return raw === '' ? null : (JSON.parse(raw) as unknown);
  }

  return {
    async boardIssues() {
      const jql = encodeURIComponent(pollJql(c));
      const out: BoardIssue[] = [];
      for (let startAt = 0; startAt < 1000; ) {
        const page = (await call('GET', `/rest/agile/1.0/board/${c.boardId}/issue?jql=${jql}&fields=updated&maxResults=50&startAt=${startAt}`)) as {
          issues?: Array<{ key?: unknown; fields?: { updated?: unknown } }>; total?: unknown;
        };
        const issues = page.issues ?? [];
        for (const i of issues) out.push({ key: text(i.key), updated: text(i.fields?.updated) });
        startAt += issues.length;
        if (issues.length === 0 || typeof page.total !== 'number' || startAt >= page.total) break;
      }
      return out;
    },

    async issue(key) {
      const j = (await call('GET', `/rest/api/2/issue/${encodeURIComponent(key)}?fields=summary,description,reporter,created,updated,status,issuetype`)) as {
        key?: unknown;
        fields?: {
          summary?: unknown; description?: unknown; reporter?: { displayName?: unknown } | null; created?: unknown;
          updated?: unknown; status?: { name?: unknown } | null; issuetype?: { name?: unknown } | null;
        };
      };
      const f = j.fields ?? {};
      return {
        key: text(j.key) || key,
        summary: text(f.summary),
        description: text(f.description),
        reporter: text(f.reporter?.displayName),
        created: text(f.created),
        updated: text(f.updated),
        status: text(f.status?.name),
        issueType: text(f.issuetype?.name),
      };
    },

    async addComment(key, body) {
      await call('POST', `/rest/api/2/issue/${encodeURIComponent(key)}/comment`, { body });
    },

    async transitions(key) {
      const j = (await call('GET', `/rest/api/2/issue/${encodeURIComponent(key)}/transitions`)) as {
        transitions?: Array<{ id?: unknown; name?: unknown; to?: { name?: unknown } }>;
      };
      return (j.transitions ?? []).map((t) => ({ id: text(t.id), name: text(t.name), to: text(t.to?.name) }));
    },

    async doTransition(key, transitionId) {
      await call('POST', `/rest/api/2/issue/${encodeURIComponent(key)}/transitions`, { transition: { id: transitionId } });
    },

    browseUrl(key) {
      return `${base}/browse/${key}`;
    },
  };
}

/** The transition whose name, or whose target status, matches `wanted` (case-insensitive). */
export function findTransition(list: readonly Transition[], wanted: string): Transition | null {
  const w = wanted.trim().toLowerCase();
  return list.find((t) => t.name.toLowerCase() === w) ?? list.find((t) => t.to.toLowerCase() === w) ?? null;
}
