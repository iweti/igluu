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
  { path: 'agendamento', title: bookingTitle, loadComponent: loadBookingEntry },
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () => import('./not-found').then((page) => page.NotFound),
  },
];
