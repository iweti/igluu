'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { companyPath, loginPath } from '@/lib/companies';
import { panelPath, sections, type PanelSection } from '@/lib/panel';

export function AdminShell({
  slug,
  name,
  active,
  items,
  children,
}: {
  slug: string;
  name: string;
  active: PanelSection;
  items: PanelSection[];
  children: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  async function signOut() {
    if (busy) return;
    setError('');
    setBusy(true);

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
      // A failed request and a failed response both allow the user to retry.
    }
    setError('Não foi possível sair. Tente novamente.');
    setBusy(false);
  }

  return (
    <div
      className="bg-site-bg text-site-text min-h-screen md:grid md:grid-cols-[15rem_minmax(0,1fr)]"
      data-site-theme={slug}
    >
      <aside className="border-site-line bg-site-panel border-b p-4 md:sticky md:top-0 md:h-screen md:overflow-auto md:border-e md:border-b-0 md:p-5">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={panelPath(slug)}
            onClick={() => setMenuOpen(false)}
            className="font-heading text-xl font-bold"
          >
            {name}
          </Link>
          <button
            type="button"
            aria-controls="admin-navigation"
            aria-expanded={menuOpen}
            className="border-site-line min-h-11 rounded-md border px-3 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            Menu
          </button>
        </div>
        <nav
          id="admin-navigation"
          aria-label="Navegação administrativa"
          className={`mt-4 ${menuOpen ? 'block' : 'hidden'} md:block`}
        >
          <ul className="grid gap-1">
            {items.map((item) => (
              <li key={item}>
                <Link
                  href={panelPath(slug, item)}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active === item ? 'page' : undefined}
                  className="hover:bg-site-bg aria-[current=page]:bg-site-action-bg aria-[current=page]:text-site-action-text flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold"
                >
                  {sections[item]}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-site-line mt-5 grid gap-2 border-t px-3 pt-3">
            <Link
              className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              href={companyPath(slug)}
            >
              Ver site
            </Link>
            <button
              type="button"
              className="site-action disabled:opacity-60"
              disabled={busy}
              onClick={signOut}
            >
              {busy ? 'Saindo…' : 'Sair'}
            </button>
          </div>
        </nav>
      </aside>
      <main className="site-container py-8 sm:py-12">
        {error && (
          <p role="alert" className="mb-4 text-sm font-semibold">
            {error}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
