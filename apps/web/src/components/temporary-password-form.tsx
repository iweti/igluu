'use client';

import { useState, type SubmitEvent } from 'react';
import { loginPath } from '@/lib/companies';
import { panelPath } from '@/lib/panel';
import { panelError, panelField, postPanel } from '@/components/panel-fields';

export function TemporaryPasswordForm({ slug }: { slug: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const password = data.get('password');
    if (password !== data.get('confirmation')) {
      setError('As senhas precisam ser iguais.');
      return;
    }
    const failure = 'Não foi possível trocar a senha. Tente novamente.';
    setBusy(true);
    setError('');
    try {
      const response = await postPanel('/v1/session/password', { password });
      if (response.ok) {
        window.location.replace(panelPath(slug));
        return;
      }
      setError(await panelError(response, failure));
    } catch {
      setError(failure);
    }
    setBusy(false);
  }

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/v1/session', {
        method: 'DELETE',
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        window.location.replace(loginPath(slug));
        return;
      }
    } catch {
      // Allow the employee to retry.
    }
    setError('Não foi possível sair. Tente novamente.');
    setBusy(false);
  }

  return (
    <main
      className="bg-site-bg text-site-text grid min-h-screen place-items-center p-5"
      data-site-theme={slug}
    >
      <form
        className="border-site-line bg-site-panel rounded-site-panel grid w-full max-w-md gap-4 border p-6"
        method="post"
        onSubmit={submit}
      >
        <h1 className="font-heading text-3xl font-semibold">Defina sua senha</h1>
        <p>Troque a senha inicial para abrir a agenda.</p>
        <label className="grid gap-1 font-semibold">
          Nova senha
          <input
            className={panelField}
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={256}
          />
        </label>
        <label className="grid gap-1 font-semibold">
          Confirme a nova senha
          <input
            className={panelField}
            name="confirmation"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={256}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="site-action disabled:opacity-60" type="submit" disabled={busy}>
          {busy ? 'Salvando…' : 'Salvar senha'}
        </button>
        <button
          className="w-fit min-h-11 text-sm underline"
          type="button"
          disabled={busy}
          onClick={signOut}
        >
          Sair
        </button>
      </form>
    </main>
  );
}
