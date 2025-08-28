import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./subscription-list/subscription-list.component').then(m => m.SubscriptionListComponent)
  },
  {
    path: 'list',
    loadComponent: () => import('./subscription-list/subscription-list.component').then(m => m.SubscriptionListComponent)
  }
] as Routes;
