import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { TemporaryPasswordForm } from '@/components/temporary-password-form';
import { fetchGo, sessionCookieHeader } from '@/lib/go-api';
import { loginPath } from '@/lib/panel';

export default async function PasswordPage() {
  const cookie = sessionCookieHeader((await headers()).get('cookie'));
  if (!cookie) redirect(loginPath());
  const response = await fetchGo('/v1/session/password', cookie).catch(() => null);
  if (!response?.ok) redirect(loginPath(response?.status === 401 ? undefined : 'conexao'));
  return <TemporaryPasswordForm />;
}
