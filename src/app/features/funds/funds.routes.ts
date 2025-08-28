import { Routes } from '@angular/router';

export default [
  {
    path: '',
    loadComponent: () => import('./fund-list/fund-list.component').then(m => m.FundListComponent)
  }
] as Routes;
