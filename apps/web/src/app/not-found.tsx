import type { Metadata } from 'next';
import Link from 'next/link';
import { companyPath, defaultCompany } from '@/lib/companies';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  const company = defaultCompany();
  return (
    <main className="site-container py-16">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <Link className="mt-4 inline-block underline" href={companyPath(company.slug)}>
        Conhecer {company.name}
      </Link>
    </main>
  );
}
