// Express 5 app: JSON API, raw work-item files, and the built Angular SPA. Work items are
// read-only; the only writes are factory.config.json (PUT /api/config) and cloning a
// registered project (POST /api/projects/:id/clone), both guarded against cross-site requests.
import express from 'express';
import type { Request, Response, NextFunction, Express } from 'express';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import type { ConfigResponse, FactoryConfig } from '../shared/config.ts';
import { CONFIG_FILE_NAME, validateConfig } from '../shared/config.ts';
import {
  checkProjects, cloneProject, CloneError, readConfigFile, readLastRun, resolveWorktreesDir, run, writeConfigFile,
} from './factory-config.ts';
import type { Runner } from './factory-config.ts';
import { readWorkItems } from './work-items.ts';

export interface AppOptions {
  workItemsDir: string;
  appDir: string;
  /** Repository root: holds factory.config.json and .factory/. Defaults to two levels above workItemsDir. */
  repoRoot?: string;
  now?: () => Date;
  /** Runs git; replaced in tests. */
  runner?: Runner;
  /** Environment used to report whether Jira credentials are set. */
  env?: Record<string, string | undefined>;
}

/** The write routes. Everything else accepts GET only. */
const WRITE_ROUTES: ReadonlyArray<{ method: string; re: RegExp }> = [
  { method: 'PUT', re: /^\/api\/config$/ },
  { method: 'POST', re: /^\/api\/projects\/[^/]+\/clone$/ },
];

/**
 * A write must come from a page this server served: the Host is a loopback name (no DNS
 * rebinding), the Origin matches it (no cross-site form or fetch), and the body is JSON
 * (which a cross-site request can't send without a preflight, and preflights are refused).
 */
export function writeRefusal(req: Request): string | null {
  const host = req.get('host') ?? '';
  const hostname = host.replace(/:\d+$/, '');
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(hostname)) return 'the Host header must be a loopback address';
  const origin = req.get('origin');
  if (origin !== `http://${host}`) return 'the request must come from the dashboard page (Origin mismatch)';
  if (!req.is('application/json')) return 'the body must be JSON';
  return null;
}

function isInside(root: string, candidate: string): boolean {
  const rel = path.relative(root, candidate);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

/**
 * Maps a URL path (already split off its mount point) to a real file inside `root`.
 * Returns null for anything that is not an existing regular file under `root`.
 */
export async function resolveInside(root: string, urlPath: string): Promise<string | null> {
  if (!urlPath.startsWith('/')) return null;
  const rawSegments = urlPath.slice(1).split('/');
  if (rawSegments.some((s) => s === '')) return null;

  const segments: string[] = [];
  for (const raw of rawSegments) {
    let seg: string;
    try {
      seg = decodeURIComponent(raw);
    } catch {
      return null;
    }
    if (seg.startsWith('.') || /[/\\:\x00-\x1f]/.test(seg)) return null;
    segments.push(seg);
  }

  let rootReal: string;
  try {
    rootReal = await realpath(root);
  } catch {
    return null;
  }
  const candidate = path.join(rootReal, ...segments);
  if (!isInside(rootReal, candidate)) return null;

  let real: string;
  try {
    real = await realpath(candidate);
  } catch {
    return null;
  }
  if (!isInside(rootReal, real)) return null;

  try {
    if (!(await stat(real)).isFile()) return null;
  } catch {
    return null;
  }
  return real;
}

function notFound(_req: Request, res: Response): void {
  res.status(404).type('text/plain').send('404 Not Found');
}

export function createApp(options: AppOptions): Express {
  const { workItemsDir, appDir } = options;
  const repoRoot = options.repoRoot ?? path.resolve(workItemsDir, '..', '..');
  const configFile = path.join(repoRoot, CONFIG_FILE_NAME);
  const lastRunFile = path.join(repoRoot, '.factory', 'poller-last-run.json');
  const runner = options.runner ?? run;
  const env = options.env ?? process.env;
  const app = express();
  app.disable('x-powered-by');

  // GET everywhere; PUT/POST only on the write routes, and only from the dashboard page.
  // Every other method is refused, including HEAD and OPTIONS (so cross-site preflights fail).
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'GET') {
      next();
      return;
    }
    const route = WRITE_ROUTES.find((r) => r.re.test(req.path));
    if (!route || route.method !== req.method) {
      res.set('Allow', route ? `GET, ${route.method}` : 'GET');
      res.status(405).type('text/plain').send('405 Method Not Allowed');
      return;
    }
    const refusal = writeRefusal(req);
    if (refusal !== null) {
      res.status(403).json({ error: `Refused: ${refusal}.` });
      return;
    }
    next();
  });

  const configResponse = async (state?: { exists: boolean; config: FactoryConfig; errors: ConfigResponse['errors'] }): Promise<ConfigResponse> => {
    const s = state ?? (await readConfigFile(configFile));
    const [checks, lastRun] = await Promise.all([checkProjects(s.config, runner), readLastRun(lastRunFile)]);
    return {
      file: CONFIG_FILE_NAME,
      exists: s.exists,
      config: s.config,
      errors: s.errors,
      checks,
      credentials: { token: Boolean(env['JIRA_API_TOKEN']), email: Boolean(env['JIRA_EMAIL']) },
      worktreesDir: resolveWorktreesDir(s.config, repoRoot),
      lastRun,
    };
  };

  app.get('/api/config', async (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    res.json(await configResponse());
  });

  app.put('/api/config', express.json({ limit: '256kb' }), async (req: Request, res: Response) => {
    const { config, errors } = validateConfig(req.body);
    if (config === null) {
      res.status(400).json({ error: 'The configuration has problems, so nothing was saved.', errors });
      return;
    }
    await writeConfigFile(configFile, config);
    res.set('Cache-Control', 'no-store');
    res.json(await configResponse({ exists: true, config, errors: [] }));
  });

  app.post('/api/projects/:id/clone', express.json({ limit: '1kb' }), async (req: Request, res: Response) => {
    const state = await readConfigFile(configFile);
    if (state.errors.length > 0) {
      res.status(409).json({ error: `${CONFIG_FILE_NAME} has problems; fix them first.` });
      return;
    }
    const project = state.config.projects.find((p) => p.id === req.params['id']);
    if (!project) {
      res.status(404).json({ error: `Project ${String(req.params['id'])} isn't in the registry.` });
      return;
    }
    try {
      await cloneProject(project, runner);
    } catch (e) {
      const status = e instanceof CloneError ? e.status : 500;
      res.status(status).json({ error: (e as Error).message });
      return;
    }
    res.json(await configResponse(state));
  });

  app.get('/api/work-items', async (_req: Request, res: Response) => {
    const payload = await readWorkItems(workItemsDir, options.now?.());
    res.set('Cache-Control', 'no-store');
    res.json(payload);
  });

  app.use('/api', notFound);

  app.use('/files', async (req: Request, res: Response) => {
    const real = await resolveInside(workItemsDir, req.path);
    if (real === null) {
      notFound(req, res);
      return;
    }
    let bytes: Buffer;
    try {
      bytes = await readFile(real);
    } catch {
      notFound(req, res);
      return;
    }
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');
    res.send(bytes);
  });

  const sendIndex = async (req: Request, res: Response): Promise<void> => {
    let bytes: Buffer;
    try {
      bytes = await readFile(path.join(appDir, 'index.html'));
    } catch {
      res
        .status(404)
        .type('text/plain')
        .send(
          "404 Not Found: the dashboard app isn't built yet. Run npm start --prefix tools/dashboard.",
        );
      return;
    }
    res.set('Cache-Control', 'no-cache');
    res.type('html');
    res.send(bytes);
  };
  app.get(['/', '/settings', '/work-items/:id', '/view/*path'], sendIndex);

  // Build output assets (JS, CSS, ...). Anything else is a 404.
  app.use(async (req: Request, res: Response) => {
    const real = await resolveInside(appDir, req.path);
    if (real === null) {
      notFound(req, res);
      return;
    }
    let bytes: Buffer;
    try {
      bytes = await readFile(real);
    } catch {
      notFound(req, res);
      return;
    }
    const ext = path.extname(real);
    res.type(ext === '' ? 'application/octet-stream' : ext);
    res.send(bytes);
  });

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    console.error(err);
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(500).type('text/plain').send('500 Internal Server Error');
  });

  return app;
}
