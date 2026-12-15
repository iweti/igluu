'use client';

import { useState } from 'react';
import {
  clinic,
  formatDate as dateLabel,
  professionalName,
  professionals,
  reservationId,
  serviceName,
  services,
  useBookingDemo,
} from '../booking-demo';
import { DemoShell } from '../demo-shell';

export default function ClientArea() {
  const demo = useBookingDemo();
  const { firstDay } = demo;
  const [service, setService] = useState(services[0].id);
  const [professional, setProfessional] = useState(professionals[0].id);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [time, setTime] = useState('');
  const [feedback, setFeedback] = useState('');
  const date = selectedDate ?? firstDay;
  const available = demo.daySlots(date, professional).filter((slot) => !slot.reservation);
  const reservations = demo.reservations
    .filter((item) => item.customer === 'mariana')
    .sort((first, second) =>
      `${first.date}${first.time}`.localeCompare(`${second.date}${second.time}`),
    );

  function clearTime() {
    setTime('');
    setFeedback('');
  }

  function confirm() {
    const booked = demo.reserve({ date, time, service, professional, customer: 'mariana' });
    setTime('');
    setFeedback(
      booked
        ? `Reserva de teste confirmada para ${dateLabel(date)}, às ${time}. Veja em Minhas reservas.`
        : 'Esse horário está indisponível. Selecione outro para continuar.',
    );
  }

  return (
    <DemoShell
      heading="Área do cliente"
      description="Encontre um horário na clínica e acompanhe as suas reservas de teste."
    >
      <nav aria-label="Seções da área do cliente" className="mb-4 flex flex-wrap gap-x-5">
        <a className="demo-quick-link" href="#horarios">
          Buscar horários
        </a>
        <a className="demo-quick-link" href="#minhas-reservas">
          Minhas reservas
        </a>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="demo-panel" id="horarios" aria-labelledby="horarios-titulo">
          <h2 id="horarios-titulo" className="text-2xl font-bold tracking-tight">
            Buscar horários
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold">
              Serviço
              <select
                className="demo-field"
                value={service}
                onChange={(event) => {
                  setService(event.target.value);
                  clearTime();
                }}
              >
                {services.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Profissional
              <select
                className="demo-field"
                value={professional}
                onChange={(event) => {
                  setProfessional(event.target.value);
                  clearTime();
                }}
              >
                {professionals.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Data
              <input
                className="demo-field"
                type="date"
                min={firstDay}
                value={date}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  clearTime();
                }}
              />
            </label>
          </div>

          <fieldset className="mt-5 min-w-0">
            <legend className="text-sm font-bold">Horários disponíveis</legend>
            {available.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {available.map((slot) => (
                  <button
                    key={slot.time}
                    className="demo-secondary aria-pressed:border-[#1459d9] aria-pressed:bg-[#edf5ff]"
                    type="button"
                    aria-pressed={time === slot.time}
                    onClick={() => {
                      setTime(slot.time);
                      setFeedback('');
                    }}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            ) : firstDay ? (
              <p className="mt-2 text-sm text-[#4e6074]">
                Sem horários disponíveis para essa data. Escolha outro dia ou profissional.
              </p>
            ) : null}
          </fieldset>

          <button className="demo-primary mt-5" type="button" disabled={!time} onClick={confirm}>
            Confirmar reserva de teste
          </button>
          <p role="status" className="mt-3 text-sm font-semibold text-[#174690]">
            {feedback}
          </p>
        </section>

        <section
          className="demo-panel"
          id="minhas-reservas"
          aria-labelledby="minhas-reservas-titulo"
        >
          <h2 id="minhas-reservas-titulo" className="text-2xl font-bold tracking-tight">
            Minhas reservas
          </h2>
          <p className="mt-1 text-sm text-[#4e6074]">Perfil de demonstração de Mariana Costa</p>
          <ul className="mt-4 grid gap-3">
            {reservations.length > 0 ? (
              reservations.map((reservation) => (
                <li
                  key={reservationId(reservation)}
                  className="rounded-xl border border-[#dce8f4] bg-[#f6faff] p-4"
                >
                  <p className="font-bold">{serviceName(reservation.service)}</p>
                  <p className="text-sm text-[#4e6074]">
                    {clinic} · {professionalName(reservation.professional)}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#174690]">
                    {dateLabel(reservation.date)} às {reservation.time} · Confirmada
                  </p>
                </li>
              ))
            ) : firstDay ? (
              <li className="text-sm text-[#4e6074]">Nenhuma reserva nesta demonstração.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </DemoShell>
  );
}
