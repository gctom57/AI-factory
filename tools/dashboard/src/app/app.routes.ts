import { Routes } from '@angular/router';
import { OverviewPage } from './overview-page';
import { DetailsPage } from './details-page';

export const routes: Routes = [
  { path: '', component: OverviewPage },
  { path: 'work-items/:id', component: DetailsPage },
  { path: '**', redirectTo: '' },
];
