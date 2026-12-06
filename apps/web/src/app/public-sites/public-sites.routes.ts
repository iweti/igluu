import { Routes } from '@angular/router';

export const publicSiteRoutes: Routes = [
  {
    path: 'empresas/studio-aurora',
    title: 'Studio Aurora · Barbearia',
    loadComponent: () => import('./studio-aurora/studio-aurora').then((page) => page.StudioAurora),
  },
  {
    path: 'empresas/aurora-jardins',
    title: 'Aurora Jardins · Salão e estética',
    loadComponent: () =>
      import('./aurora-jardins/aurora-jardins').then((page) => page.AuroraJardins),
  },
];
