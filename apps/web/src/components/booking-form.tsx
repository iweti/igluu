'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { ownerPath, panelPath, type BookingCatalog } from '@/lib/panel';
import { panelError, panelField, postPanel } from '@/components/panel-fields';

export function BookingForm({
  slug,
  today,
  catalog,
}: {
  slug: string;
  today: string;
  catalog: BookingCatalog;
}) {
  const router = useRouter();
  const [serviceId, setService] = useState('');
  const [professionalId, setProfessional] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const [reload, setReload] = useState(0);
  const [availability, setAvailability] = useState<{ key: string; slots: string[] | null }>();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const request = useRef<{ payload: string; id: string }>(null);
  const query = new URLSearchParams({
    service: serviceId,
    professional: professionalId,
    date,
  }).toString();
  const key = `${query}:${reload}`;
  const ready = Boolean(serviceId && professionalId && date);
  const slots = availability?.key === key ? availability.slots : undefined;

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(`${ownerPath(slug, 'slots')}?${query}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
        });
        const slots: string[] | null = response.ok ? ((await response.json()) ?? []) : null;
        if (!controller.signal.aborted) setAvailability({ key, slots });
      } catch {
        if (!controller.signal.aborted) setAvailability({ key, slots: null });
      }
    }
    void load();
    return () => controller.abort();
  }, [key, query, ready, slug]);

  function refreshSlots() {
    setTime('');
    setReload((previous) => previous + 1);
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !slots?.includes(time)) return;
    const data = new FormData(event.currentTarget);
    const payload = {
      serviceId,
      professionalId,
      date,
      time,
      customer: {
        name: String(data.get('name')).trim(),
        phone: String(data.get('phone')).replace(/\D/g, ''),
      },
    };
    const fingerprint = JSON.stringify(payload);
    if (request.current?.payload !== fingerprint) {
      request.current = { payload: fingerprint, id: crypto.randomUUID() };
    }
    const failure = 'Não foi possível confirmar o agendamento. Tente novamente.';
    setSaving(true);
    setError('');
    try {
      const response = await postPanel(ownerPath(slug, 'appointments'), {
        ...payload,
        requestId: request.current.id,
      });
      if (response.ok) {
        router.push(panelPath(slug, 'agenda', date));
        return;
      }
      setError(await panelError(response, failure));
      if (response.status === 409) refreshSlots();
    } catch {
      setError(failure);
    }
    setSaving(false);
  }

  return (
    <form
      className="border-site-line bg-site-panel rounded-site-panel max-w-3xl border p-5"
      method="post"
      onSubmit={submit}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2" disabled={saving}>
        <label className="grid gap-1 font-semibold">
          Serviço
          <select
            required
            value={serviceId}
            className={panelField}
            onChange={(event) => {
              setService(event.target.value);
              setProfessional('');
              setTime('');
            }}
          >
            <option value="">Selecione um serviço</option>
            {catalog.services?.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 font-semibold">
          Profissional
          <select
            required
            value={professionalId}
            className={panelField}
            disabled={!serviceId}
            onChange={(event) => {
              setProfessional(event.target.value);
              setTime('');
            }}
          >
            <option value="">Selecione um profissional</option>
            {catalog.professionals
              ?.filter((professional) => professional.serviceIds.includes(serviceId))
              .map((professional) => (
                <option key={professional.id} value={professional.id}>
                  {professional.name}
                </option>
              ))}
          </select>
        </label>
        <label className="grid gap-1 font-semibold">
          Data
          <input
            required
            type="date"
            min={today}
            value={date}
            className={panelField}
            onChange={(event) => {
              setDate(event.target.value);
              setTime('');
            }}
          />
        </label>
        <label className="grid gap-1 font-semibold">
          Horário
          <select
            required
            disabled={!slots?.length}
            value={time}
            className={panelField}
            onChange={(event) => setTime(event.target.value)}
          >
            <option value="">Selecione um horário</option>
            {slots?.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>
        {ready && (
          <div className="sm:col-span-2" role="status">
            {slots === undefined && <p>Consultando horários…</p>}
            {slots?.length === 0 && <p>Sem horários disponíveis para esta seleção.</p>}
            {slots === null && (
              <button type="button" className="underline" onClick={refreshSlots}>
                Falha ao consultar horários. Tentar novamente.
              </button>
            )}
          </div>
        )}
        <label className="grid gap-1 font-semibold">
          Nome do cliente
          <input name="name" required minLength={3} maxLength={100} className={panelField} />
        </label>
        <label className="grid gap-1 font-semibold">
          Telefone com DDD
          <input name="phone" type="tel" required maxLength={25} className={panelField} />
        </label>
      </fieldset>
      {error && (
        <p role="alert" className="mt-4">
          {error}
        </p>
      )}
      <button
        className="site-action mt-5 disabled:opacity-60"
        type="submit"
        disabled={saving || !time}
      >
        {saving ? 'Confirmando…' : 'Confirmar agendamento'}
      </button>
    </form>
  );
}
