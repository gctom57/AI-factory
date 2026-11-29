import { Routes, UrlMatchResult, UrlSegment } from '@angular/router';
import { OverviewPage } from './overview-page';
import { DetailsPage } from './details-page';
import { FileViewPage } from './file-view-page';
import { SettingsPage } from './settings-page';

export function viewPathMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  return segments.length > 0 ? { consumed: segments } : null;
}

export const routes: Routes = [
  { path: '', component: OverviewPage },
  { path: 'settings', component: SettingsPage },
  { path: 'work-items/:id', component: DetailsPage },
  { path: 'view', children: [{ matcher: viewPathMatcher, component: FileViewPage }] },
  { path: '**', redirectTo: '' },
];
