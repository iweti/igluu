import { Routes } from '@angular/router';
import { adminRoutes } from './admin/admin.routes';
import { publicSiteRoutes } from './public-sites/public-sites.routes';

export const routes: Routes = [
  ...adminRoutes,
  ...publicSiteRoutes,
  { path: '', pathMatch: 'full', redirectTo: 'empresas/studio-aurora' },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./not-found').then((page) => page.NotFound),
  },
];
