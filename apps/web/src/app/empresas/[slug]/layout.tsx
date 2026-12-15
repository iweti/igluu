import type { ReactNode } from 'react';
import { publishedCompanies } from '@/lib/companies';

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCompanies().map(({ slug }) => ({ slug }));
}

export default function CompanyLayout({ children }: { children: ReactNode }) {
  return children;
}
