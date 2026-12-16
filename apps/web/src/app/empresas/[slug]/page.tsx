import { notFound } from 'next/navigation';
import { CompanySite } from '@/components/company-site';
import { publishedCompanies } from '@/lib/companies';

type Props = PageProps<'/empresas/[slug]'>;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const company = publishedCompanies().find((item) => item.slug === slug);
  if (!company) return { title: 'Página não encontrada' };
  return { title: `${company.name} · ${company.title}` };
}

export default async function CompanyPage({ params }: Props) {
  const { slug } = await params;
  const company = publishedCompanies().find((item) => item.slug === slug);
  if (!company) notFound();

  return <CompanySite company={company} />;
}

export function generateStaticParams() {
  return publishedCompanies().map(({ slug }) => ({ slug }));
}
