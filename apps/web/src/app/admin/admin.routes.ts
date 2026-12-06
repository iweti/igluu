import { Route, Routes } from '@angular/router';
import { ADMIN_COMPANY, AdminCompany, adminPath } from '../auth/admin-company';
import { companyAccessGuard } from '../auth/company-access-guard';

function companyAdminRoute(
  company: AdminCompany,
  loadPanel: NonNullable<Route['loadComponent']>,
): Route {
  return {
    path: adminPath(company.slug).slice(1),
    providers: [{ provide: ADMIN_COMPANY, useValue: company }],
    children: [
      {
        path: 'login',
        title: `Entrar · ${company.name}`,
        loadComponent: () =>
          import('../auth/admin-login/admin-login').then((page) => page.AdminLogin),
      },
      {
        path: '',
        pathMatch: 'full',
        title: `Painel · ${company.name}`,
        canActivate: [companyAccessGuard],
        loadComponent: loadPanel,
      },
    ],
  };
}

export const adminRoutes: Routes = [
  companyAdminRoute({ slug: 'studio-aurora', name: 'Studio Aurora' }, () =>
    import('./studio-aurora/studio-aurora-admin').then((page) => page.StudioAuroraAdmin),
  ),
  companyAdminRoute({ slug: 'aurora-jardins', name: 'Aurora Jardins' }, () =>
    import('./aurora-jardins/aurora-jardins-admin').then((page) => page.AuroraJardinsAdmin),
  ),
];
