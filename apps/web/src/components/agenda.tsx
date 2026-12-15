'use client';

import { useEffect, useState } from 'react';
import { loginPath } from '@/lib/companies';

import { statusLabels, type Appointment } from '@/lib/panel';

function AgendaResults({ slug, date }: { slug: string; date: string }) {
  const [result, setResult] = useState<Appointment[] | 'error'>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const query = new URLSearchParams({ date });
      try {
        const response = await fetch(
          `/v1/owner/businesses/${encodeURIComponent(slug)}/agenda?${query}`,
          { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]) },
        );
        if (controller.signal.aborted) return;
        if ([401, 403, 404].includes(response.status)) {
          window.location.replace(loginPath(slug, response.status === 401 ? undefined : 'acesso'));
          return;
        }
        if (!response.ok) {
          setResult('error');
          return;
        }
        const appointments: Appointment[] = await response.json();
        if (!controller.signal.aborted) setResult(appointments);
      } catch {
        if (!controller.signal.aborted) setResult('error');
      }
    }
    void load();
    return () => controller.abort();
  }, [slug, date, attempt]);

  if (result === undefined) return <p>Carregando a agenda…</p>;
  if (result === 'error') {
    return (
      <>
        <p>Não foi possível consultar a agenda.</p>
        <button
          type="button"
          className="site-action mt-3"
          onClick={() => {
            setResult(undefined);
            setAttempt((previous) => previous + 1);
          }}
        >
          Tentar novamente
        </button>
      </>
    );
  }

  if (result.length === 0) return <p>Nenhum agendamento para esta data.</p>;

  return (
    <ul role="list">
      {result.map((item) => (
        <li
          key={item.id}
          className="border-site-line grid gap-1 border-bs py-3 sm:grid-cols-[5rem_1fr_auto] sm:gap-3"
        >
          <time className="font-bold tabular-nums" dateTime={item.time}>
            {item.time}
          </time>
          <div>
            <p className="font-semibold">{item.customerName}</p>
            <p className="text-sm">
              {item.service} · {item.professional}
            </p>
          </div>
          <p className="text-sm">{statusLabels[item.status]}</p>
        </li>
      ))}
    </ul>
  );
}

export function Agenda({ slug, initialDate }: { slug: string; initialDate: string }) {
  const [date, setDate] = useState(initialDate);
  return (
    <section
      aria-labelledby="agenda-titulo"
      className="border-site-line bg-site-panel rounded-site-panel min-w-0 border p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="agenda-titulo" className="font-heading text-2xl font-semibold">
          Atendimentos por data
        </h2>
        <label className="grid gap-1 text-sm font-semibold">
          Data
          <input
            type="date"
            className="border-site-line bg-site-bg min-h-11 w-fit max-w-full rounded-md border px-3 font-normal"
            value={date}
            onChange={(event) => setDate(event.currentTarget.value)}
          />
        </label>
      </div>
      <div className="mt-5" aria-live="polite">
        {date ? (
          <AgendaResults key={date} slug={slug} date={date} />
        ) : (
          <p>Selecione uma data para consultar a agenda.</p>
        )}
      </div>
    </section>
  );
}
