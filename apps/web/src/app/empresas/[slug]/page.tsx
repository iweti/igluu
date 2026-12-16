import { notFound } from 'next/navigation';
import { CompanySite } from '@/components/company-site';
import { companyBySlug } from '@/lib/companies';

type Props = PageProps<'/empresas/[slug]'>;

export async function generateMetadata({ params }: Props) {
  const company = companyBySlug((await params).slug);
  if (!company) return { title: 'Página não encontrada' };
  return { title: `${company.name} · ${company.title}` };
}

export default async function CompanyPage({ params }: Props) {
  const company = companyBySlug((await params).slug);
  if (!company) notFound();

  return <CompanySite company={company} />;
}
