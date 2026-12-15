import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin-shell';
import { Agenda } from '@/components/agenda';
import { BookingForm } from '@/components/booking-form';
import { StaffForm } from '@/components/staff-form';
import { companyBySlug, loginPath } from '@/lib/companies';
import { fetchGo, sessionCookieHeader } from '@/lib/go-api';
import {
  ownerPath,
  panelPath,
  sections,
  statusLabels,
  type Appointment,
  type BookingCatalog,
  type PanelAccess,
  type PanelSection,
  type StaffAccount,
} from '@/lib/panel';

type Props = PageProps<'/empresas/[slug]/admin'>;

export async function generateMetadata({ params }: Props) {
  const company = companyBySlug((await params).slug);
  return { title: company ? `Painel · ${company.name}` : 'Página não encontrada' };
}

function getGo(path: string, cookie: string) {
  return fetchGo(path, cookie).catch(() => null);
}

const businessDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
});
const businessTime = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo',
  timeStyle: 'short',
});

async function Dashboard({ slug, cookie, now }: { slug: string; cookie: string; now: Date }) {
  const response = await getGo(
    `${ownerPath(slug, 'agenda')}?date=${businessDate.format(now)}`,
    cookie,
  );
  if (!response?.ok) return <p role="alert">Não foi possível carregar o resumo.</p>;
  const appointments: Appointment[] = await response.json();
  const time = businessTime.format(now);
  const upcoming = appointments.filter(
    (item) => item.time >= time && ['scheduled', 'confirmed'].includes(item.status),
  );
  return (
    <div className="grid gap-6">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Object.entries(statusLabels).map(([status, label]) => (
          <div
            key={status}
            className="border-site-line bg-site-panel rounded-site-panel border p-4"
          >
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1 text-3xl font-bold">
              {appointments.filter((item) => item.status === status).length}
            </dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="font-heading mb-3 text-2xl font-semibold">Próximos atendimentos de hoje</h2>
        {upcoming.length ? (
          <ul className="divide-site-line divide-y">
            {upcoming.map((item) => (
              <li key={item.id} className="py-3">
                <time dateTime={item.time} className="font-bold">
                  {item.time}
                </time>{' '}
                · {item.customerName} · {item.service} · {item.professional}
              </li>
            ))}
          </ul>
        ) : (
          <p>Sem próximos atendimentos hoje.</p>
        )}
        <Link href={panelPath(slug)} className="site-action mt-4">
          Abrir agenda
        </Link>
      </section>
    </div>
  );
}

export default async function AdminPage({ params, searchParams }: Props) {
  const company = companyBySlug((await params).slug);
  if (!company) notFound();
  const slug = company.slug;
  const cookie = sessionCookieHeader((await headers()).get('cookie'));
  if (!cookie) redirect(loginPath(slug));
  const response = await getGo(`/v1/panel/businesses/${encodeURIComponent(slug)}/access`, cookie);
  if (response?.status === 401) {
    const password = await getGo('/v1/session/password', cookie);
    if (password?.ok) redirect(`${panelPath(slug)}/senha`);
    redirect(loginPath(slug));
  }
  if (response?.status === 404) redirect(loginPath(slug, 'acesso'));
  if (!response?.ok) redirect(loginPath(slug, 'conexao'));
  const access: PanelAccess = await response.json();
  const { secao, data } = await searchParams;
  const menu: PanelSection[] = ['agenda'];
  if (access.role === 'owner') {
    menu.push('dashboard');
    if (access.staffEnabled || access.hasStaff) menu.push('funcionarios');
    menu.push('novo');
  }
  const section = menu.find((item) => item === secao) ?? 'agenda';
  if (secao && section !== secao) redirect(panelPath(slug));
  const now = new Date();
  const today = businessDate.format(now);
  const date = typeof data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : today;

  let content = <Agenda key={date} slug={slug} initialDate={date} />;
  if (section === 'dashboard') {
    content = <Dashboard slug={slug} cookie={cookie} now={now} />;
  }
  if (section === 'funcionarios') {
    const staff = await getGo(ownerPath(slug, 'staff'), cookie);
    content = staff?.ok ? (
      <StaffForm
        slug={slug}
        enabled={access.staffEnabled}
        accounts={(await staff.json()) as StaffAccount[]}
      />
    ) : (
      <p role="alert">Não foi possível consultar as contas.</p>
    );
  }
  if (section === 'novo') {
    const catalog = await getGo(`/v1/public/businesses/${encodeURIComponent(slug)}`, '');
    content = catalog?.ok ? (
      <BookingForm slug={slug} today={today} catalog={(await catalog.json()) as BookingCatalog} />
    ) : (
      <p role="alert">Não foi possível carregar o catálogo.</p>
    );
  }

  return (
    <AdminShell slug={slug} name={company.name} active={section} items={menu}>
      <h1 className="font-heading mb-6 text-4xl font-semibold sm:text-5xl">{sections[section]}</h1>
      {content}
    </AdminShell>
  );
}
