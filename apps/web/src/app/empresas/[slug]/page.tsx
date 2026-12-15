import { notFound } from 'next/navigation';
import { AuroraJardins } from '@/components/aurora-jardins';
import { StudioAurora } from '@/components/studio-aurora';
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

  return company.slug === 'studio-aurora' ? (
    <StudioAurora company={company} />
  ) : (
    <AuroraJardins company={company} />
  );
}
