import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CompanySite } from '@/components/company-site';
import { companyBySlug } from '@/lib/companies';

const company = companyBySlug(process.env.IGLUU_PUBLIC_SITE ?? '');

export const metadata: Metadata = company ? { title: `${company.name} · ${company.title}` } : {};

export default function Home() {
  if (!company) redirect('/agendamento');
  return <CompanySite company={company} />;
}
