// Express 5 app: read-only JSON API, raw work-item files, and the built Angular SPA.
import express from 'express';
import type { Request, Response, NextFunction, Express } from 'express';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { readWorkItems } from './work-items.ts';

export interface AppOptions {
  workItemsDir: string;
  appDir: string;
  now?: () => Date;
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
  const app = express();
  app.disable('x-powered-by');

  // Read-only: every method other than GET is refused, including HEAD and OPTIONS.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      res.set('Allow', 'GET');
      res.status(405).type('text/plain').send('405 Method Not Allowed');
      return;
    }
    next();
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
  app.get(['/', '/work-items/:id', '/view/*path'], sendIndex);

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
