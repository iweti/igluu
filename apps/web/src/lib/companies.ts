export const companies = [
  {
    slug: 'studio-aurora',
    name: 'Studio Aurora',
    title: 'Barbearia',
    location: 'Centro · São Paulo, SP',
    contactEmail: 'studio-aurora@example.test',
  },
  {
    slug: 'aurora-jardins',
    name: 'Aurora Jardins',
    title: 'Salão e estética',
    location: 'Jardins · São Paulo, SP',
    contactEmail: 'aurora-jardins@example.test',
  },
] as const;

export type Company = (typeof companies)[number];

export function companyBySlug(slug: string) {
  return companies.find((company) => company.slug === slug);
}

export function companyPath(slug: string) {
  return `/empresas/${slug}`;
}

export function publishedCompanies() {
  const site = process.env.IGLUU_PUBLIC_SITE || process.env.IGLUU_DEV_SITE || process.env.SITE;
  if (!site) return companies;
  const company = companyBySlug(site);
  if (!company) throw new Error('SITE deve ser studio-aurora ou aurora-jardins.');
  return [company] as const;
}

export function loginPath(slug: string, notice?: 'acesso' | 'conexao') {
  return `${companyPath(slug)}/admin/login${notice ? `?aviso=${notice}` : ''}`;
}
