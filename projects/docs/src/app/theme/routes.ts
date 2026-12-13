import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'cobalt', redirectTo: 'aero', pathMatch: 'full'
  },
  {
    path: 'aero',
    loadComponent: () => import('./cobalt/cobalt').then(c => c.Cobalt),
    title: 'Default Aero UI Kit'
  },
  {
    path: 'colors',
    loadChildren: () => import('./colors/routes').then(m => m.routes),
    title: 'Colors'
  },
  {
    path: 'typography',
    loadComponent: () => import('./typography/typography').then(c => c.Typography),
    title: 'Typography'
  },
  {
    path: 'playground',
    loadComponent: () => import('./playground/playground').then(c => c.ThemePlayground),
    title: 'Theme Playground'
  },
];
