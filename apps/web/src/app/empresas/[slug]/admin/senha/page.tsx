import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { TemporaryPasswordForm } from '@/components/temporary-password-form';
import { companyBySlug, loginPath } from '@/lib/companies';
import { fetchGo, sessionCookieHeader } from '@/lib/go-api';

export default async function PasswordPage({ params }: PageProps<'/empresas/[slug]/admin/senha'>) {
  const { slug } = await params;
  if (!companyBySlug(slug)) notFound();
  const cookie = sessionCookieHeader((await headers()).get('cookie'));
  if (!cookie) redirect(loginPath(slug));
  const response = await fetchGo('/v1/session/password', cookie).catch(() => null);
  if (!response?.ok) redirect(loginPath(slug, response?.status === 401 ? undefined : 'conexao'));
  return <TemporaryPasswordForm slug={slug} />;
}
