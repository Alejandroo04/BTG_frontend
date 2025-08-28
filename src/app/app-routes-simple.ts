import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./app-simple.component').then(c => c.AppComponent)
  },
  {
    path: '**',
    redirectTo: '/home'
  }
];
