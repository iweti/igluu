import { Routes } from '@angular/router';
import { adminRoutes } from './admin/admin.routes';
import { publicSiteRoutes } from './public-sites/public-sites.routes';

const loadBookingEntry = () =>
  import('./booking-entry/booking-entry').then((page) => page.BookingEntry);
const bookingTitle = 'Agendamento · Igluu';

export const routes: Routes = [
  ...adminRoutes,
  ...publicSiteRoutes,
  { path: '', pathMatch: 'full', title: bookingTitle, loadComponent: loadBookingEntry },
  { path: 'agendamento', pathMatch: 'full', title: bookingTitle, loadComponent: loadBookingEntry },
  {
    path: 'agendamento/cliente',
    title: 'Área do cliente · Igluu',
    loadComponent: () => import('./booking-demo/client-area').then((page) => page.ClientArea),
  },
  {
    path: 'agendamento/prestador',
    title: 'Painel do prestador · Igluu',
    loadComponent: () => import('./booking-demo/provider-area').then((page) => page.ProviderArea),
  },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./not-found').then((page) => page.NotFound),
  },
];
