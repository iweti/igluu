import { InjectionToken } from '@angular/core';

export interface AdminCompany {
  slug: string;
  name: string;
}

export const ADMIN_COMPANY = new InjectionToken<AdminCompany>('Empresa do painel');

export function adminPath(slug: string): string {
  return `/empresas/${slug}/admin`;
}
