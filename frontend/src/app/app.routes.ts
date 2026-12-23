import { Routes } from '@angular/router';
import { onlyLoggedIn, onlyLoggedOut } from './core/auth';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar · Battle Work',
    canActivate: [onlyLoggedOut],
    data: { mode: 'login' },
    loadComponent: () => import('./pages/auth/auth-page').then((m) => m.AuthPage),
  },
  {
    path: 'registro',
    title: 'Crear cuenta · Battle Work',
    canActivate: [onlyLoggedOut],
    data: { mode: 'register' },
    loadComponent: () => import('./pages/auth/auth-page').then((m) => m.AuthPage),
  },
  {
    path: '',
    canActivate: [onlyLoggedIn],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'postulaciones' },
      {
        path: 'postulaciones',
        title: 'Mis postulaciones · Battle Work',
        loadComponent: () =>
          import('./pages/applications/applications-page').then((m) => m.ApplicationsPage),
      },
      {
        path: 'postulaciones/:id',
        title: 'Postulación · Battle Work',
        loadComponent: () => import('./pages/applications/detail-page').then((m) => m.DetailPage),
      },
      {
        path: 'perfil',
        title: 'Mi perfil · Battle Work',
        loadComponent: () => import('./pages/profile/profile-page').then((m) => m.ProfilePage),
      },
      {
        path: 'metricas',
        title: 'Métricas · Battle Work',
        loadComponent: () => import('./pages/metrics/metrics-page').then((m) => m.MetricsPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
