// Reads and writes factory.config.json, checks registered projects on disk, and clones a project.
import { execFile } from 'node:child_process';
import { mkdir, readdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { ConfigError, FactoryConfig, PollerRun, ProjectCheck, ProjectConfig } from '../shared/config.ts';
import { comparablePath, defaultConfig, validateConfig } from '../shared/config.ts';


export interface ConfigFileState {
  exists: boolean;
  /** The config in effect: the file's content when valid, otherwise the defaults. */
  config: FactoryConfig;
  /** Problems with the file on disk; empty when it is missing or valid. */
  errors: ConfigError[];
}

export async function readConfigFile(file: string): Promise<ConfigFileState> {
  let raw: string;
  try {
    raw = await readFile(file, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return { exists: false, config: defaultConfig(), errors: [] };
    return { exists: true, config: defaultConfig(), errors: [{ path: '', message: `can't be read: ${(e as Error).message}` }] };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.startsWith('﻿') ? raw.slice(1) : raw);
  } catch (e) {
    return { exists: true, config: defaultConfig(), errors: [{ path: '', message: `isn't valid JSON: ${(e as Error).message}` }] };
  }
  const { config, errors } = validateConfig(parsed);
  return { exists: true, config: config ?? defaultConfig(), errors };
}

/** Writes the config atomically (temporary file, then rename). */
export async function writeConfigFile(file: string, config: FactoryConfig): Promise<void> {
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(config, null, 2) + '\n', 'utf8');
  await rename(tmp, file);
}

export interface RunResult {
  code: number | null;
  stdout: string;
  stderr: string;
}

export interface RunOptions {
  cwd?: string;
  timeoutMs?: number;
  /** Full environment for the child; defaults to this process's environment. */
  env?: NodeJS.ProcessEnv;
}

export type Runner = (cmd: string, args: string[], opts?: RunOptions) => Promise<RunResult>;

/** Runs a program without a shell. Never rejects; a failure to start gives code null. */
export const run: Runner = (cmd, args, opts = {}) =>
  new Promise((resolve) => {
    execFile(
      cmd, args,
      { cwd: opts.cwd, env: opts.env, timeout: opts.timeoutMs ?? 20_000, windowsHide: true, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        const code = error ? (typeof (error as { code?: unknown }).code === 'number' ? (error as { code: number }).code : null) : 0;
        resolve({ code, stdout: String(stdout), stderr: String(stderr || (error && code === null ? error.message : '')) });
      },
    );
  });

/** host/path form of a Git URL, for comparing remotes written differently. */
export function normalizeRemote(url: string): string {
  let u = url.trim();
  const scp = /^[\w.-]+@([\w.-]+):(.+)$/.exec(u);
  if (scp) u = `${scp[1]}/${scp[2]}`;
  else u = u.replace(/^[a-z+]+:\/\//i, '').replace(/^[^@/]+@/, '');
  u = u.replace(/\.git$/i, '').replace(/\/+$/, '');
  const slash = u.indexOf('/');
  return slash < 0 ? u.toLowerCase() : u.slice(0, slash).toLowerCase() + u.slice(slash);
}

export async function checkProject(p: ProjectConfig, runner: Runner = run): Promise<ProjectCheck> {
  const out: ProjectCheck = {
    pathExists: false, isGitRepo: false, actualRemote: null, remoteMatches: null, branchExists: null, problems: [],
  };
  try {
    const st = await stat(p.path);
    out.pathExists = true;
    if (!st.isDirectory()) {
      out.problems.push('the path is a file, not a folder');
      return out;
    }
  } catch {
    out.problems.push(p.remote !== '' ? 'not on this computer: clone it' : 'not on this computer, and no remote to clone from');
    return out;
  }
  const top = await runner('git', ['-C', p.path, 'rev-parse', '--show-toplevel']);
  if (top.code !== 0 || comparablePath(top.stdout.trim()) !== comparablePath(p.path)) {
    out.problems.push(top.code !== 0 ? 'the folder isn\'t a Git repository' : 'the folder is inside another Git repository, not the root of one');
    return out;
  }
  out.isGitRepo = true;
  const remote = await runner('git', ['-C', p.path, 'remote', 'get-url', 'origin']);
  out.actualRemote = remote.code === 0 ? remote.stdout.trim() : null;
  if (p.remote !== '') {
    out.remoteMatches = out.actualRemote !== null && normalizeRemote(out.actualRemote) === normalizeRemote(p.remote);
    if (!out.remoteMatches) {
      out.problems.push(out.actualRemote === null ? 'the clone has no origin remote' : `origin is ${out.actualRemote}, not the registered remote`);
    }
  }
  const local = await runner('git', ['-C', p.path, 'rev-parse', '--verify', '--quiet', `refs/heads/${p.defaultBranch}`]);
  const tracking = local.code === 0
    ? local
    : await runner('git', ['-C', p.path, 'rev-parse', '--verify', '--quiet', `refs/remotes/origin/${p.defaultBranch}`]);
  out.branchExists = tracking.code === 0;
  if (!out.branchExists) out.problems.push(`branch ${p.defaultBranch} doesn't exist in the clone`);
  return out;
}

export async function checkProjects(c: FactoryConfig, runner: Runner = run): Promise<Record<string, ProjectCheck>> {
  const entries = await Promise.all(c.projects.map(async (p) => [p.id, await checkProject(p, runner)] as const));
  return Object.fromEntries(entries);
}

export class CloneError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Clones a registered project into its path. The path must not exist yet (or be an empty folder). */
export async function cloneProject(p: ProjectConfig, runner: Runner = run): Promise<RunResult> {
  if (p.remote === '') throw new CloneError(400, `${p.id} has no remote to clone from`);
  try {
    const st = await stat(p.path);
    if (!st.isDirectory() || (await readdir(p.path)).length > 0) {
      throw new CloneError(409, `${p.path} already exists and isn't empty, so nothing was cloned`);
    }
  } catch (e) {
    if (e instanceof CloneError) throw e;
    await mkdir(path.dirname(p.path), { recursive: true });
  }
  const res = await runner('git', ['clone', '--', p.remote, p.path], { timeoutMs: 15 * 60_000 });
  if (res.code !== 0) throw new CloneError(502, `git clone failed: ${(res.stderr || res.stdout).trim() || 'no output'}`);
  return res;
}

export async function readLastRun(file: string): Promise<PollerRun | null> {
  try {
    const v = JSON.parse(await readFile(file, 'utf8')) as PollerRun;
    return typeof v === 'object' && v !== null && typeof v.startedAt === 'string' ? v : null;
  } catch {
    return null;
  }
}

export function resolveWorktreesDir(c: FactoryConfig, repoRoot: string): string {
  return c.automation.worktreesDir !== '' ? c.automation.worktreesDir : path.join(path.dirname(repoRoot), '.factory-worktrees');
}
