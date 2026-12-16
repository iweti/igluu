import { companyPath } from '@/lib/companies';

export const statusLabels = {
  scheduled: 'Agendado',
  confirmed: 'Confirmado',
  in_progress: 'Em atendimento',
  completed: 'Concluído',
  canceled: 'Cancelado',
  no_show: 'Não compareceu',
};

export interface Appointment {
  id: string;
  customerName: string;
  service: string;
  professional: string;
  time: string;
  status: keyof typeof statusLabels;
}

export const sections = {
  agenda: 'Agendamentos',
  dashboard: 'Dashboard',
  funcionarios: 'Funcionários',
  novo: 'Novo agendamento',
} as const;

export type PanelSection = keyof typeof sections;
export type PanelAccess = {
  role: 'owner' | 'staff';
  businessName: string;
  staffEnabled: boolean;
  hasStaff: boolean;
};
export type StaffAccount = { name: string; email: string; passwordPending: boolean };
export type BookingCatalog = {
  business: { closesAt: number };
  services: { id: string; name: string }[];
  professionals: { id: string; name: string; serviceIds: string[] }[];
};

export function panelPath(slug: string, section: PanelSection = 'agenda', date?: string) {
  const query = new URLSearchParams();
  if (section !== 'agenda') query.set('secao', section);
  if (date) query.set('data', date);
  return `${companyPath(slug)}/admin${query.size ? `?${query}` : ''}`;
}

export function ownerPath(slug: string, resource: string) {
  return `/v1/owner/businesses/${encodeURIComponent(slug)}/${resource}`;
}

export function loginPath(notice?: 'acesso' | 'conexao') {
  return notice ? `/login?aviso=${notice}` : '/login';
}
