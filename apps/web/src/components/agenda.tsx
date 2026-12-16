'use client';

import { useEffect, useState, type SubmitEvent } from 'react';
import { loginPath, ownerPath, statusLabels, type Appointment } from '@/lib/panel';
import { panelError, panelField, postPanel } from './panel-fields';

function AppointmentActions({
  slug,
  date,
  item,
  onChange,
}: {
  slug: string;
  date: string;
  item: Appointment;
  onChange: (message: string) => void;
}) {
  const [action, setAction] = useState<'reschedule' | 'cancel'>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || busy) return;
    const data = new FormData(event.currentTarget);
    const change =
      action === 'reschedule'
        ? { action, date: data.get('date'), time: data.get('time') }
        : { action };
    setBusy(true);
    setError('');
    const failure =
      'Não foi possível alterar o agendamento. Atualize a agenda antes de tentar novamente.';
    try {
      const response = await postPanel(
        ownerPath(slug, `appointments/${encodeURIComponent(item.id)}`),
        change,
        'PATCH',
      );
      if (response.ok) {
        setAction(undefined);
        onChange(action === 'cancel' ? 'Agendamento cancelado.' : 'Agendamento remarcado.');
      } else if (response.status === 401) {
        window.location.replace(loginPath());
      } else {
        setError(await panelError(response, failure));
      }
    } catch {
      setError(failure);
    }
    setBusy(false);
  }

  return (
    <div className="mt-2 sm:col-span-full">
      {!action ? (
        <div className="flex flex-wrap gap-4">
          <button
            className="min-h-11 underline"
            type="button"
            onClick={() => setAction('reschedule')}
          >
            Remarcar
          </button>
          <button className="min-h-11 underline" type="button" onClick={() => setAction('cancel')}>
            Cancelar agendamento
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid max-w-md gap-3">
          {action === 'reschedule' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                Nova data
                <input
                  className={panelField}
                  name="date"
                  type="date"
                  required
                  defaultValue={date}
                />
              </label>
              <label className="grid gap-1">
                Novo horário
                <input
                  className={panelField}
                  name="time"
                  type="time"
                  required
                  defaultValue={item.time}
                />
              </label>
            </div>
          ) : (
            <p>
              Cancelar o agendamento de {item.customerName} às {item.time}?
            </p>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <button className="site-action" type="submit" disabled={busy}>
              {busy
                ? 'Salvando…'
                : action === 'reschedule'
                  ? 'Salvar novo horário'
                  : 'Confirmar cancelamento'}
            </button>
            <button
              className="min-h-11 underline"
              type="button"
              disabled={busy}
              onClick={() => {
                setAction(undefined);
                setError('');
              }}
            >
              Voltar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AgendaResults({
  slug,
  date,
  editable,
}: {
  slug: string;
  date: string;
  editable: boolean;
}) {
  const [result, setResult] = useState<Appointment[] | 'error'>();
  const [attempt, setAttempt] = useState(0);
  const [feedback, setFeedback] = useState('');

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
          window.location.replace(loginPath(response.status === 401 ? undefined : 'acesso'));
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

  return (
    <>
      {feedback && (
        <p role="status" className="mb-3 font-semibold">
          {feedback}
        </p>
      )}
      {result.length === 0 && <p>Nenhum agendamento para esta data.</p>}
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
            {editable && ['scheduled', 'confirmed'].includes(item.status) && (
              <AppointmentActions
                slug={slug}
                date={date}
                item={item}
                onChange={(message) => {
                  setFeedback(message);
                  setAttempt((previous) => previous + 1);
                }}
              />
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Agenda({
  slug,
  initialDate,
  editable,
}: {
  slug: string;
  initialDate: string;
  editable: boolean;
}) {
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
          <AgendaResults key={date} slug={slug} date={date} editable={editable} />
        ) : (
          <p>Selecione uma data para consultar a agenda.</p>
        )}
      </div>
    </section>
  );
}
