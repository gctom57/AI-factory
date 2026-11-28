import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { WorkItemsResponse } from '../../shared/api-types';

@Injectable({ providedIn: 'root' })
export class WorkItemsService {
  private readonly http = inject(HttpClient);

  /** Cold observable: every subscription issues a new request (no caching). */
  load(): Observable<WorkItemsResponse> {
    return this.http.get<WorkItemsResponse>('/api/work-items');
  }

  /** Raw text of a file served under /files/. */
  loadFile(fileHref: string): Observable<string> {
    return this.http.get(fileHref, { responseType: 'text' });
  }
}

/** Short user-facing description of a failed load. */
export function describeError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    return err.status === 0 ? 'server unreachable' : `HTTP ${err.status}`;
  }
  return 'unexpected error';
}
