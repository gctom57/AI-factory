import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { ConfigError, ConfigResponse, FactoryConfig } from '../../shared/config';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly http = inject(HttpClient);

  load(): Observable<ConfigResponse> {
    return this.http.get<ConfigResponse>('/api/config');
  }

  save(config: FactoryConfig): Observable<ConfigResponse> {
    return this.http.put<ConfigResponse>('/api/config', config);
  }

  clone(projectId: string): Observable<ConfigResponse> {
    return this.http.post<ConfigResponse>(`/api/projects/${encodeURIComponent(projectId)}/clone`, {});
  }
}

/** Message and field errors of a failed write. */
export function describeWriteError(err: unknown): { message: string; errors: ConfigError[] } {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return { message: 'The dashboard server is unreachable.', errors: [] };
    const body = err.error as { error?: unknown; errors?: unknown } | null;
    const message = typeof body?.error === 'string' ? body.error : `HTTP ${err.status}`;
    const errors = Array.isArray(body?.errors) ? (body.errors as ConfigError[]) : [];
    return { message, errors };
  }
  return { message: 'Unexpected error.', errors: [] };
}
