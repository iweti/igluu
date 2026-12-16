import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { SignOut } from '@/components/sign-out';
import { fetchGo, sessionCookieHeader } from '@/lib/go-api';
import { panelPath } from '@/lib/panel';

export const metadata = { title: 'Entrar · Igluu' };

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { aviso, empresa } = await searchParams;
  const unavailable = 'Não foi possível consultar sua sessão. Tente novamente.';
  const cookie = sessionCookieHeader((await headers()).get('cookie'));
  let notice = aviso === 'conexao' ? unavailable : '';
  if (cookie) {
    const session = await fetchGo('/v1/session', cookie).catch(() => null);
    if (session?.ok) {
      const businesses: { slug: string; name: string }[] = await session.json();
      if (businesses.length === 1 && aviso !== 'acesso' && empresa !== 'selecionar') {
        redirect(panelPath(businesses[0].slug));
      }
      return (
        <main
          data-site-theme="igluu"
          className="bg-site-bg text-site-text grid min-h-screen place-items-center p-5"
        >
          <section className="border-site-line bg-site-panel rounded-site-panel w-full max-w-lg border p-6">
            <h1 className="font-heading text-3xl font-semibold">Minhas empresas</h1>
            {aviso === 'acesso' && (
              <p role="alert" className="mt-3">
                Sua conta não tem acesso a essa agenda.
              </p>
            )}
            {businesses.length ? (
              <ul className="mt-4 grid gap-3">
                {businesses.map((business) => (
                  <li key={business.slug}>
                    <Link className="site-action" href={panelPath(business.slug)}>
                      {business.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4">Sua conta ainda não está vinculada a uma empresa.</p>
            )}
            <SignOut />
          </section>
        </main>
      );
    }
    if (session?.status === 401) {
      const password = await fetchGo('/v1/session/password', cookie).catch(() => null);
      if (password?.ok) redirect('/senha');
      notice = password?.status === 401 ? 'Entre para abrir sua agenda.' : unavailable;
    } else {
      notice = unavailable;
    }
  }
  return <LoginForm notice={notice} />;
}
