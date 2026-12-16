'use client';

import { useRouter } from 'next/navigation';
import { useState, type SubmitEvent } from 'react';
import { ownerPath } from '@/lib/panel';
import { panelError, panelField, postPanel } from './panel-fields';

const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function minutes(value: FormDataEntryValue | null) {
  const [hour, minute] = String(value).split(':').map(Number);
  return hour * 60 + minute;
}

export function InitialAgendaForm({ slug }: { slug: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const selectedDays = fields.getAll('weekday').map(Number);
    if (!selectedDays.length) {
      setError('Selecione pelo menos um dia de atendimento.');
      return;
    }
    setError('');
    setBusy(true);
    const failure = 'Não foi possível configurar a agenda. Tente novamente.';
    try {
      const response = await postPanel(ownerPath(slug, 'schedule'), {
        service: fields.get('service'),
        duration: Number(fields.get('duration')),
        priceCents: Math.round(Number(fields.get('price')) * 100),
        professional: fields.get('professional'),
        opensAt: minutes(fields.get('opensAt')),
        closesAt: minutes(fields.get('closesAt')),
        weekdays: selectedDays,
      });
      if (response.ok || response.status === 409) {
        router.refresh();
        return;
      }
      setError(await panelError(response, failure));
    } catch {
      setError(failure);
    }
    setBusy(false);
  }

  return (
    <form
      onSubmit={submit}
      className="border-site-line bg-site-panel rounded-site-panel max-w-2xl border p-5 sm:p-7"
    >
      <h2 className="font-heading text-2xl font-semibold">Configure a agenda</h2>
      <p className="mt-2">Defina o expediente e cadastre o primeiro serviço e profissional.</p>
      <fieldset disabled={busy} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1">
          Serviço
          <input name="service" className={panelField} maxLength={100} required />
        </label>
        <label className="grid gap-1">
          Profissional
          <input name="professional" className={panelField} maxLength={100} required />
        </label>
        <label className="grid gap-1">
          Duração em minutos
          <input name="duration" type="number" min={15} max={480} className={panelField} required />
        </label>
        <label className="grid gap-1">
          Preço em reais
          <input
            name="price"
            type="number"
            min={0}
            max={9999999.99}
            step={0.01}
            className={panelField}
            required
          />
        </label>
        <label className="grid gap-1">
          Abertura
          <input name="opensAt" type="time" className={panelField} required />
        </label>
        <label className="grid gap-1">
          Fechamento
          <input name="closesAt" type="time" className={panelField} required />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 font-semibold">Dias de atendimento</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {weekdays.map((day, index) => (
              <label key={day} className="inline-flex min-h-9 items-center gap-2">
                <input name="weekday" value={index} type="checkbox" />
                {day}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>
      {error && (
        <p role="alert" className="mt-3">
          {error}
        </p>
      )}
      <button className="site-action mt-5" type="submit" disabled={busy}>
        {busy ? 'Salvando…' : 'Salvar configuração'}
      </button>
    </form>
  );
}
