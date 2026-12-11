import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: 'buyer',
    loadComponent: () => import('./features/listings/buyer-workspace.component')
      .then(m => m.BuyerWorkspaceComponent)
  },
  {
    path: 'listings/:id',
    loadComponent: () => import('./features/listings/listing-detail.component')
      .then(m => m.ListingDetailComponent)
  },
  {
    path: 'agent',
    canActivate: [roleGuard('Agent')],
    loadComponent: () => import('./features/dashboard/agent-dashboard.component')
      .then(m => m.AgentDashboardComponent)
  },
  {
    path: '',
    loadComponent: () => import('./features/listings/landing.component')
      .then(m => m.LandingComponent)
  },
  { path: '**', redirectTo: 'buyer' }
];
