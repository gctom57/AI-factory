// Factory configuration (factory.config.json at the repository root): the project registry,
// the Jira polling settings and the automation switches. Shared by the dashboard server, the
// dashboard UI and the Jira poller. No credentials live here: the Jira token and e-mail come
// from the environment (JIRA_API_TOKEN, JIRA_EMAIL).

export const CONFIG_FILE_NAME = 'factory.config.json';
export const CONFIG_VERSION = 1;

/** A work-item folder name: three digits (factory items) or a Jira issue key. */
export const WORK_ITEM_ID_RE = /^(?:\d{3}|[A-Z][A-Z0-9_]+-\d+)$/;
export const JIRA_ISSUE_KEY_RE = /^[A-Z][A-Z0-9_]+-\d+$/;
export const JIRA_PROJECT_KEY_RE = /^[A-Z][A-Z0-9_]+$/;
export const PROJECT_ID_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

export interface JiraConfig {
  /** e.g. https://yourco.atlassian.net; '' while Jira isn't set up. */
  baseUrl: string;
  /** The board to poll; null while Jira isn't set up. */
  boardId: number | null;
  /** 'currentUser()' (the token's owner) or an account ID / username. */
  assignee: string;
  /** Tickets in this status (and assigned as above) are picked up. */
  triggerStatus: string;
  /** Name of the transition run once every PR of a ticket is open, e.g. 'Review'. */
  reviewTransition: string;
  pollMinutes: number;
}

export interface AutomationConfig {
  /** Run /spec on new tickets. */
  intake: boolean;
  /** Implement approved specs in worktrees and open PRs. */
  implement: boolean;
  /** Where per-ticket worktrees go; '' means `<parent of the factory repo>/.factory-worktrees`. */
  worktreesDir: string;
  /** Claude Code executable. */
  claudeCommand: string;
}

export interface ProjectConfig {
  /** Registry ID, also used in branch, worktree and record names. */
  id: string;
  /** Jira project keys whose tickets concern this project (e.g. BVS for BVS-123). */
  jiraKeys: string[];
  /** Absolute path of the local clone. */
  path: string;
  /** Git remote URL used to clone and to open PRs; '' if none. */
  remote: string;
  defaultBranch: string;
  /** What the project is; helps match tickets that don't name it. */
  description: string;
}

export interface FactoryConfig {
  version: number;
  jira: JiraConfig;
  automation: AutomationConfig;
  projects: ProjectConfig[];
}

export interface ConfigError {
  /** Field path, e.g. 'projects[1].path' or 'jira.baseUrl'. */
  path: string;
  message: string;
}

export function defaultConfig(): FactoryConfig {
  return {
    version: CONFIG_VERSION,
    jira: {
      baseUrl: '',
      boardId: null,
      assignee: 'currentUser()',
      triggerStatus: '',
      reviewTransition: '',
      pollMinutes: 10,
    },
    automation: { intake: true, implement: true, worktreesDir: '', claudeCommand: 'claude' },
    projects: [],
  };
}

export function emptyProject(): ProjectConfig {
  return {
    id: '', jiraKeys: [], path: '', remote: '', defaultBranch: 'main', description: '',
  };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const CONTROL_RE = /[\x00-\x1f\x7f]/;

export function isAbsolutePath(p: string): boolean {
  return /^[A-Za-z]:[\\/]/.test(p) || p.startsWith('/') || p.startsWith('\\\\');
}

export function isRemoteUrl(r: string): boolean {
  if (r.startsWith('-') || /\s/.test(r)) return false;
  return /^https:\/\/[^/]+\/.+/.test(r) || /^ssh:\/\/[^/]+\/.+/.test(r) || /^[\w.-]+@[\w.-]+:.+/.test(r);
}

export function isBranchName(b: string): boolean {
  return /^[A-Za-z0-9._/-]+$/.test(b) && !b.startsWith('-') && !b.startsWith('/') && !b.endsWith('/')
    && !b.includes('..') && !b.includes('//') && !b.endsWith('.lock');
}

/** Keeps a path's spelling but uses forward slashes and no trailing separator, for comparisons. */
export function comparablePath(p: string): string {
  return p.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();
}

/**
 * Validates and normalizes untrusted input (the file on disk or a PUT body). Missing fields take
 * their defaults; strings are trimmed. Returns the config only when there are no errors.
 */
export function validateConfig(input: unknown): { config: FactoryConfig | null; errors: ConfigError[] } {
  const errors: ConfigError[] = [];
  const err = (path: string, message: string): void => {
    errors.push({ path, message });
  };
  const d = defaultConfig();
  if (!isObject(input)) {
    return { config: null, errors: [{ path: '', message: 'must be a JSON object' }] };
  }

  const str = (obj: Record<string, unknown>, key: string, path: string, fallback: string): string => {
    const v = obj[key];
    if (v === undefined || v === null) return fallback;
    if (typeof v !== 'string') {
      err(path, 'must be text');
      return fallback;
    }
    const t = v.trim();
    if (CONTROL_RE.test(t)) err(path, 'must be a single line without control characters');
    return t;
  };
  const bool = (obj: Record<string, unknown>, key: string, path: string, fallback: boolean): boolean => {
    const v = obj[key];
    if (v === undefined || v === null) return fallback;
    if (typeof v !== 'boolean') {
      err(path, 'must be true or false');
      return fallback;
    }
    return v;
  };
  const strList = (obj: Record<string, unknown>, key: string, path: string): string[] => {
    const v = obj[key];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) {
      err(path, 'must be a list of text values');
      return [];
    }
    return (v as string[]).map((x) => x.trim()).filter((x) => x !== '');
  };

  if (input['version'] !== undefined && input['version'] !== CONFIG_VERSION) {
    err('version', `must be ${CONFIG_VERSION}`);
  }

  // jira
  const jiraIn = input['jira'] === undefined ? {} : input['jira'];
  const jira: JiraConfig = { ...d.jira };
  if (!isObject(jiraIn)) {
    err('jira', 'must be an object');
  } else {
    jira.baseUrl = str(jiraIn, 'baseUrl', 'jira.baseUrl', '').replace(/\/+$/, '');
    if (jira.baseUrl !== '' && !/^https?:\/\/[^\s/]+$/.test(jira.baseUrl)) {
      err('jira.baseUrl', 'must be the site address only, like https://yourco.atlassian.net');
    }
    const board = jiraIn['boardId'];
    if (board === undefined || board === null || board === '') {
      jira.boardId = null;
    } else if (typeof board === 'number' && Number.isInteger(board) && board > 0) {
      jira.boardId = board;
    } else if (typeof board === 'string' && /^\d+$/.test(board.trim()) && Number(board) > 0) {
      jira.boardId = Number(board);
    } else {
      err('jira.boardId', 'must be a positive whole number');
    }
    jira.assignee = str(jiraIn, 'assignee', 'jira.assignee', d.jira.assignee) || d.jira.assignee;
    if (jira.assignee !== 'currentUser()' && !/^[\w.@:-]+$/.test(jira.assignee)) {
      err('jira.assignee', 'must be currentUser() or an account ID / username (letters, digits, . _ - : @)');
    }
    jira.triggerStatus = str(jiraIn, 'triggerStatus', 'jira.triggerStatus', '');
    if (/["\\]/.test(jira.triggerStatus)) err('jira.triggerStatus', 'must not contain " or \\');
    jira.reviewTransition = str(jiraIn, 'reviewTransition', 'jira.reviewTransition', '');
    const poll = jiraIn['pollMinutes'];
    if (poll === undefined || poll === null || poll === '') {
      jira.pollMinutes = d.jira.pollMinutes;
    } else {
      const n = typeof poll === 'string' ? Number(poll) : poll;
      if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 1440) {
        err('jira.pollMinutes', 'must be a whole number from 1 to 1440');
      } else {
        jira.pollMinutes = n;
      }
    }
  }

  // automation
  const autoIn = input['automation'] === undefined ? {} : input['automation'];
  const automation: AutomationConfig = { ...d.automation };
  if (!isObject(autoIn)) {
    err('automation', 'must be an object');
  } else {
    automation.intake = bool(autoIn, 'intake', 'automation.intake', d.automation.intake);
    automation.implement = bool(autoIn, 'implement', 'automation.implement', d.automation.implement);
    automation.worktreesDir = str(autoIn, 'worktreesDir', 'automation.worktreesDir', '');
    if (automation.worktreesDir !== '' && !isAbsolutePath(automation.worktreesDir)) {
      err('automation.worktreesDir', 'must be an absolute path, or empty for the default');
    }
    automation.claudeCommand = str(autoIn, 'claudeCommand', 'automation.claudeCommand', d.automation.claudeCommand)
      || d.automation.claudeCommand;
    if (automation.claudeCommand.startsWith('-')) err('automation.claudeCommand', 'must not start with -');
  }

  // projects
  const projects: ProjectConfig[] = [];
  const projIn = input['projects'] === undefined ? [] : input['projects'];
  if (!Array.isArray(projIn)) {
    err('projects', 'must be a list');
  } else {
    projIn.forEach((raw, i) => {
      const at = `projects[${i}]`;
      if (!isObject(raw)) {
        err(at, 'must be an object');
        return;
      }
      const p: ProjectConfig = {
        id: str(raw, 'id', `${at}.id`, ''),
        jiraKeys: strList(raw, 'jiraKeys', `${at}.jiraKeys`).map((k) => k.toUpperCase()),
        path: str(raw, 'path', `${at}.path`, ''),
        remote: str(raw, 'remote', `${at}.remote`, ''),
        defaultBranch: str(raw, 'defaultBranch', `${at}.defaultBranch`, 'main') || 'main',
        description: str(raw, 'description', `${at}.description`, ''),
      };
      if (!PROJECT_ID_RE.test(p.id)) {
        err(`${at}.id`, 'must be 1 to 64 lowercase letters, digits, . _ or -, starting with a letter or digit');
      }
      p.jiraKeys.forEach((k, ki) => {
        if (!JIRA_PROJECT_KEY_RE.test(k)) err(`${at}.jiraKeys[${ki}]`, `"${k}" isn't a Jira project key (like BVS)`);
      });
      if (new Set(p.jiraKeys).size !== p.jiraKeys.length) err(`${at}.jiraKeys`, 'lists a key twice');
      if (p.path === '') err(`${at}.path`, 'is required');
      else if (!isAbsolutePath(p.path)) err(`${at}.path`, 'must be an absolute path, like H:/dev/my-project');
      if (p.remote !== '' && !isRemoteUrl(p.remote)) {
        err(`${at}.remote`, 'must be an https://, ssh:// or git@host:path Git URL');
      }
      if (!isBranchName(p.defaultBranch)) err(`${at}.defaultBranch`, 'isn\'t a valid branch name');
      projects.push(p);
    });

    const ids = new Map<string, number>();
    const paths = new Map<string, number>();
    projects.forEach((p, i) => {
      if (p.id !== '') {
        if (ids.has(p.id)) err(`projects[${i}].id`, `"${p.id}" is already used by projects[${ids.get(p.id)}]`);
        else ids.set(p.id, i);
      }
      if (p.path !== '') {
        const cp = comparablePath(p.path);
        if (paths.has(cp)) err(`projects[${i}].path`, `is already used by projects[${paths.get(cp)}]`);
        else paths.set(cp, i);
      }
    });
  }

  if (errors.length > 0) return { config: null, errors };
  return { config: { version: CONFIG_VERSION, jira, automation, projects }, errors };
}

export function isJiraConfigured(c: FactoryConfig): boolean {
  return c.jira.baseUrl !== '' && c.jira.boardId !== null && c.jira.triggerStatus !== '';
}

/** Registry projects claiming a Jira project key. */
export function projectsForJiraKey(c: FactoryConfig, jiraProjectKey: string): ProjectConfig[] {
  const k = jiraProjectKey.toUpperCase();
  return c.projects.filter((p) => p.jiraKeys.includes(k));
}

/** Sort key for work-item IDs: factory items (NNN) first in number order, then Jira keys by project and number. */
export function compareWorkItemIds(a: string, b: string): number {
  const na = /^\d{3}$/.test(a);
  const nb = /^\d{3}$/.test(b);
  if (na !== nb) return na ? -1 : 1;
  if (na) return a < b ? -1 : a > b ? 1 : 0;
  const [pa = '', xa = '0'] = a.split('-');
  const [pb = '', xb = '0'] = b.split('-');
  if (pa !== pb) return pa < pb ? -1 : 1;
  return Number(xa) - Number(xb);
}

/** State of one registered project on disk (GET /api/config). */
export interface ProjectCheck {
  pathExists: boolean;
  isGitRepo: boolean;
  actualRemote: string | null;    // origin URL of the clone
  remoteMatches: boolean | null;  // null when no remote is registered or no repository
  branchExists: boolean | null;   // null when not checked (no repository)
  problems: string[];             // empty when everything checks out
}
/** Summary of the Jira poller's latest run (.factory/poller-last-run.json). */
export interface PollerRun {
  startedAt: string;              // ISO date-time
  finishedAt: string | null;
  ok: boolean;
  actions: string[];              // what the run did, one line each
  errors: string[];
}
/** GET /api/config and PUT /api/config. */
export interface ConfigResponse {
  file: string;                   // path relative to the repository root
  exists: boolean;
  config: FactoryConfig;
  errors: ConfigError[];   // problems with the file on disk
  checks: Record<string, ProjectCheck>;       // by project ID
  credentials: { token: boolean; email: boolean };
  worktreesDir: string;           // resolved worktrees folder
  lastRun: PollerRun | null;
}

/** Per-ticket poller record: docs/work-items/<KEY>/jira.json. Written only by the Jira poller. */
export interface JiraRecord {
  key: string;
  url: string;
  summary: string;
  /** Ticket text as it was when taken in (Jira wiki markup). */
  description?: string;
  reporter?: string;
  created?: string;
  issueType?: string;
  /** Jira's `updated` value of the ticket when it was taken in. */
  snapshotUpdated: string;
  /** Projects resolved at intake: from the Jira project key, then mentions in the ticket. */
  projects: string[];
  intake: PhaseRecord;
  implementation?: PhaseRecord;
  /** Set once the PR-links comment is posted; never posted twice. */
  prComment?: { at: string; links: string[] };
  /** Set once the review transition succeeded; never run twice. */
  transition?: { at: string; name: string };
  flags: {
    changedInJiraAt?: string;
    leftQueryAt?: string;
    lastError?: { at: string; message: string };
  };
}

export interface PhaseRecord {
  state: 'waiting-clone' | 'running' | 'done' | 'failed' | 'no-changes' | 'skipped';
  at: string;
  detail: string;
}

/** Plain-language notices for the requester, from a ticket's poller record. */
export function jiraFlags(r: JiraRecord): string[] {
  const out: string[] = [];
  const day = (iso: string): string => iso.slice(0, 10);
  const phase = (name: string, p: PhaseRecord | undefined): void => {
    if (!p) return;
    if (p.state === 'waiting-clone') out.push(`${name} waits for you: ${p.detail}`);
    else if (p.state === 'failed') out.push(`${name} failed on ${day(p.at)}: ${p.detail}`);
    else if (p.state === 'no-changes') out.push(`${name} produced no commits on ${day(p.at)}: ${p.detail}`);
    else if (p.state === 'running') out.push(`${name} running since ${p.at.slice(0, 16).replace('T', ' ')}`);
  };
  phase('Intake', r.intake);
  phase('Implementation', r.implementation);
  if (r.flags.changedInJiraAt) out.push(`Ticket changed in Jira after intake (noticed ${day(r.flags.changedInJiraAt)}); the work item still follows the original snapshot`);
  if (r.flags.leftQueryAt && !r.transition) out.push(`Ticket left the polled board, assignee or status (noticed ${day(r.flags.leftQueryAt)}); automation paused`);
  if (r.flags.lastError) out.push(`Poller error on ${day(r.flags.lastError.at)}: ${r.flags.lastError.message}`);
  return out;
}
