// Jira poller entry point: node tools/poller/main.ts [--dry-run] [--retry KEY ...]
// Runs once and exits; schedule it with register-task.ps1. Writes .factory/poller-last-run.json.
import { appendFile, mkdir, open, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { PollerRun } from '../dashboard/shared/config.ts';
import { CONFIG_FILE_NAME, isJiraConfigured, JIRA_ISSUE_KEY_RE } from '../dashboard/shared/config.ts';
import { readConfigFile, run } from '../dashboard/server/factory-config.ts';
import { createJiraClient } from './lib/jira.ts';
import { pollOnce } from './lib/poller.ts';

const repoRoot = path.resolve(import.meta.dirname, '..', '..');
const stateDir = path.join(repoRoot, '.factory');
const lockFile = path.join(stateDir, 'poller.lock');
const lastRunFile = path.join(stateDir, 'poller-last-run.json');
const logFile = path.join(stateDir, 'poller.log');
const STALE_LOCK_MS = 6 * 60 * 60_000;

function parseArgs(argv: string[]): { dryRun: boolean; retry: string[] } | string {
  const out = { dryRun: false, retry: [] as string[] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i] as string;
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--retry') {
      const key = argv[++i];
      if (!key || !JIRA_ISSUE_KEY_RE.test(key)) return `--retry needs a Jira key like BVS-123, got ${key ?? 'nothing'}`;
      out.retry.push(key);
    } else return `unknown argument ${a}; usage: node tools/poller/main.ts [--dry-run] [--retry KEY ...]`;
  }
  return out;
}

async function acquireLock(): Promise<boolean> {
  await mkdir(stateDir, { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fh = await open(lockFile, 'wx');
      await fh.writeFile(JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }));
      await fh.close();
      return true;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      const age = Date.now() - (await stat(lockFile)).mtimeMs;
      if (age < STALE_LOCK_MS) return false;
      process.stderr.write(`Removing a stale lock (${Math.round(age / 60_000)} min old): ${await readFile(lockFile, 'utf8').catch(() => '')}\n`);
      await rm(lockFile, { force: true });
    }
  }
  return false;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  if (typeof args === 'string') {
    process.stderr.write(`${args}\n`);
    return 2;
  }
  const started = new Date().toISOString();
  const lastRun: PollerRun = { startedAt: started, finishedAt: null, ok: false, actions: [], errors: [] };
  const finish = async (): Promise<void> => {
    lastRun.finishedAt = new Date().toISOString();
    lastRun.ok = lastRun.errors.length === 0;
    if (!args.dryRun) {
      await mkdir(stateDir, { recursive: true });
      await writeFile(lastRunFile, JSON.stringify(lastRun, null, 2) + '\n', 'utf8');
    }
  };

  const cfg = await readConfigFile(path.join(repoRoot, CONFIG_FILE_NAME));
  if (!cfg.exists || cfg.errors.length > 0) {
    lastRun.errors.push(cfg.exists ? `${CONFIG_FILE_NAME} has problems: ${cfg.errors.map((e) => `${e.path} ${e.message}`).join('; ')}` : `${CONFIG_FILE_NAME} doesn't exist; set it up on the dashboard's Settings page`);
  } else if (!isJiraConfigured(cfg.config)) {
    lastRun.errors.push('Jira isn\'t set up: fill in the site address, board ID and trigger status on the dashboard\'s Settings page');
  } else if (!process.env['JIRA_API_TOKEN']) {
    lastRun.errors.push('JIRA_API_TOKEN isn\'t set in the environment (and JIRA_EMAIL for Jira Cloud)');
  }
  if (lastRun.errors.length > 0) {
    for (const e of lastRun.errors) process.stderr.write(`${e}\n`);
    await finish();
    return 1;
  }

  if (!(await acquireLock())) {
    process.stdout.write('Another poller run is in progress; nothing done.\n');
    return 0;
  }
  try {
    const jira = createJiraClient(cfg.config.jira, {
      token: process.env['JIRA_API_TOKEN'] as string,
      ...(process.env['JIRA_EMAIL'] ? { email: process.env['JIRA_EMAIL'] } : {}),
    });
    const summary = await pollOnce({
      repoRoot, config: cfg.config, jira, runner: run, now: () => new Date(), env: process.env,
      log: (l) => {
        process.stdout.write(`${l}\n`);
        if (!args.dryRun) void appendFile(logFile, `${new Date().toISOString()} ${l}\n`).catch(() => undefined);
      },
      dryRun: args.dryRun, retry: args.retry,
    });
    lastRun.actions = summary.actions;
    lastRun.errors = summary.errors;
    if (summary.actions.length === 0 && summary.errors.length === 0) process.stdout.write('Nothing to do.\n');
  } catch (e) {
    lastRun.errors.push(`poller crashed: ${(e as Error).message}`);
    process.stderr.write(`poller crashed: ${(e as Error).stack ?? (e as Error).message}\n`);
  } finally {
    await finish();
    await rm(lockFile, { force: true });
  }
  return lastRun.errors.length === 0 ? 0 : 1;
}

process.exitCode = await main();
