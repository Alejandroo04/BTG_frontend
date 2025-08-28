import { Routes } from '@angular/router';
import { adminGuard } from '../../core/guards/admin.guard';

export default [
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'dashboard',
    canActivate: [adminGuard],
    loadComponent: () => import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  }
] as Routes;
