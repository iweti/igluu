'use client';

import { useState } from 'react';
import { loginPath } from '@/lib/panel';

export function SignOut() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch('/v1/session', {
        method: 'DELETE',
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        window.location.replace(loginPath());
        return;
      }
    } catch {
      // Keep the session screen available for another attempt.
    }
    setFailed(true);
    setBusy(false);
  }

  return (
    <div className="mt-4">
      <button type="button" className="min-h-11 underline" disabled={busy} onClick={signOut}>
        {busy ? 'Saindo…' : 'Sair'}
      </button>
      {failed && <p role="alert">Não foi possível sair. Tente novamente.</p>}
    </div>
  );
}
