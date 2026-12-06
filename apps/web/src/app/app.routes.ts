import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'empresas/studio-aurora',
    title: 'Studio Aurora · Barbearia',
    loadComponent: () =>
      import('./public-sites/studio-aurora/studio-aurora').then((page) => page.StudioAurora),
  },
  {
    path: 'empresas/aurora-jardins',
    title: 'Aurora Jardins · Salão e estética',
    loadComponent: () =>
      import('./public-sites/aurora-jardins/aurora-jardins').then((page) => page.AuroraJardins),
  },
  { path: '', pathMatch: 'full', redirectTo: 'empresas/studio-aurora' },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./public-sites/not-found').then((page) => page.NotFound),
  },
];
