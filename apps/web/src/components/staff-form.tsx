'use client';

import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { ownerPath, type StaffAccount } from '@/lib/panel';
import { panelError, panelField, postPanel } from '@/components/panel-fields';

export function StaffForm({
  slug,
  enabled,
  accounts,
}: {
  slug: string;
  enabled: boolean;
  accounts: StaffAccount[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const failure = 'Não foi possível criar a conta. Tente novamente.';
    setSaving(true);
    setMessage(undefined);
    try {
      const response = await postPanel(ownerPath(slug, 'staff'), Object.fromEntries(data));
      if (response.ok) {
        form.reset();
        router.refresh();
        setMessage({
          text: 'Conta criada. Informe a senha inicial ao funcionário por um canal seguro.',
        });
      } else {
        setMessage({ text: await panelError(response, failure), error: true });
      }
    } catch {
      setMessage({ text: failure, error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="border-site-line bg-site-panel rounded-site-panel border p-5">
        <h2 className="font-heading text-2xl font-semibold">Contas da empresa</h2>
        {accounts.length ? (
          <ul className="divide-site-line mt-3 divide-y">
            {accounts.map((account) => (
              <li key={account.email} className="py-3 break-words">
                <p className="font-semibold">{account.name}</p>
                <p className="text-sm">{account.email}</p>
                {account.passwordPending && (
                  <p className="mt-1 text-sm">Aguardando troca da senha inicial</p>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3">Nenhuma conta cadastrada.</p>
        )}
      </section>
      {enabled ? (
        <form
          className="border-site-line bg-site-panel rounded-site-panel grid content-start gap-4 border p-5"
          method="post"
          onSubmit={submit}
        >
          <h2 className="font-heading text-2xl font-semibold">Criar conta</h2>
          <label className="grid gap-1 font-semibold">
            Nome
            <input name="name" required maxLength={120} className={panelField} />
          </label>
          <label className="grid gap-1 font-semibold">
            E-mail
            <input name="email" type="email" required maxLength={254} className={panelField} />
          </label>
          <label className="grid gap-1 font-semibold">
            Senha inicial
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={256}
              className={panelField}
            />
            <span className="text-sm font-normal">
              Mínimo de 12 caracteres. O funcionário troca a senha no primeiro acesso.
            </span>
          </label>
          {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
          <button className="site-action disabled:opacity-60" disabled={saving} type="submit">
            {saving ? 'Criando…' : 'Criar conta'}
          </button>
        </form>
      ) : (
        <p>A criação de contas está desabilitada para esta empresa.</p>
      )}
    </div>
  );
}
