'use client';

import Link from 'next/link';
import { useState, type SubmitEvent } from 'react';
import { companyPath } from '@/lib/companies';

function loginMessage(status: number) {
  if (status === 401) return 'E-mail ou senha inválidos.';
  if (status === 429) return 'Aguarde um instante antes de tentar novamente.';
  return 'Não foi possível entrar. Tente novamente.';
}

export function LoginForm({ slug, name, notice }: { slug: string; name: string; notice: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email')).trim();
    const password = String(data.get('password'));
    setError('');
    setBusy(true);

    try {
      const response = await fetch('/v1/session', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const { passwordChangeRequired } = await response.json();
        window.location.replace(
          `${companyPath(slug)}/admin${passwordChangeRequired ? '/senha' : ''}`,
        );
        return;
      }
      setError(loginMessage(response.status));
    } catch {
      setError(loginMessage(0));
    }
    setBusy(false);
  }

  const message = error || notice;

  return (
    <main
      className="bg-site-bg text-site-text grid min-h-screen place-items-center p-5 sm:p-8"
      data-site-theme={slug}
    >
      <div className="border-site-line bg-site-panel rounded-site-panel w-full max-w-md border p-6 sm:p-8">
        <p className="site-kicker">{name}</p>
        <h1 className="font-heading mt-2 text-4xl font-semibold">Entrar no painel</h1>
        <form className="mt-6 grid gap-4" method="post" onSubmit={submit}>
          <label className="grid gap-1.5 font-semibold">
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              maxLength={254}
              className="border-site-line bg-site-bg min-h-11 rounded-md border px-3 font-normal"
            />
          </label>
          <label className="grid gap-1.5 font-semibold">
            Senha
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={256}
              className="border-site-line bg-site-bg min-h-11 rounded-md border px-3 font-normal"
            />
          </label>
          {message && (
            <p role="alert" className="text-sm font-semibold">
              {message}
            </p>
          )}
          <button type="submit" className="site-action disabled:opacity-60" disabled={busy}>
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
        <Link
          className="mt-5 inline-block text-sm underline underline-offset-4"
          href={companyPath(slug)}
        >
          Voltar ao site
        </Link>
      </div>
    </main>
  );
}
