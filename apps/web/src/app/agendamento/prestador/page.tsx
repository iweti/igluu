'use client';

import { useState } from 'react';
import {
  customers,
  formatDate as dateLabel,
  professionals,
  serviceName,
  useBookingDemo,
} from '../booking-demo';
import { DemoShell } from '../demo-shell';

const expenses = {
  current: [
    { label: 'Materiais odontológicos', amount: 18540 },
    { label: 'Esterilização de instrumentos', amount: 9200 },
  ],
  previous: [
    { label: 'Materiais odontológicos', amount: 14780 },
    { label: 'Manutenção de equipamentos', amount: 23000 },
  ],
};
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function currency(cents: number) {
  return brl.format(cents / 100);
}

export default function ProviderArea() {
  const demo = useBookingDemo();
  const { firstDay } = demo;
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [professional, setProfessional] = useState(professionals[0].id);
  const [feedback, setFeedback] = useState('');
  const [reminder, setReminder] = useState(false);
  const [expensePeriod, setExpensePeriod] = useState('current');
  const date = selectedDate ?? firstDay;
  const agenda = demo.daySlots(date, professional);
  const booked = demo.reservations.find((item) => item.customer === 'rafael');
  const expenseItems = expensePeriod === 'previous' ? expenses.previous : expenses.current;
  const expenseTotal = expenseItems.reduce((sum, expense) => sum + expense.amount, 0);

  function registerRequest(time: string) {
    const registered = demo.reserve({
      date,
      time,
      service: 'avaliacao',
      professional,
      customer: 'rafael',
    });
    setFeedback(
      registered
        ? `Pedido de Rafael registrado em ${dateLabel(date)}, às ${time}.`
        : 'Esse horário está indisponível ou o pedido já foi registrado.',
    );
  }

  return (
    <DemoShell
      heading="Painel do prestador"
      description="Consulte a agenda da clínica, registre um pedido de teste e acompanhe os gastos."
    >
      <nav aria-label="Seções do painel do prestador" className="mb-4 flex flex-wrap gap-x-5">
        <a className="demo-quick-link" href="#agenda">
          Agenda
        </a>
        <a className="demo-quick-link" href="#mensagens">
          Mensagens e lembretes
        </a>
        <a className="demo-quick-link" href="#gastos">
          Gastos
        </a>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="demo-panel" id="agenda" aria-labelledby="agenda-titulo">
          <h2 id="agenda-titulo" className="text-2xl font-bold tracking-tight">
            Agenda
          </h2>
          <p className="mt-1 text-sm text-[#4e6074]">
            Atendimento de segunda a sábado, das 9h às 12h.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-semibold">
              Data
              <input
                className="demo-field"
                type="date"
                min={firstDay}
                value={date}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setFeedback('');
                }}
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold">
              Profissional
              <select
                className="demo-field"
                value={professional}
                onChange={(event) => {
                  setProfessional(event.target.value);
                  setFeedback('');
                }}
              >
                {professionals.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <ul className="mt-4 divide-y divide-[#dce8f4]">
            {agenda.length > 0 ? (
              agenda.map((slot) => (
                <li
                  key={slot.time}
                  className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 py-3"
                >
                  <time dateTime={slot.time} className="font-bold tabular-nums">
                    {slot.time}
                  </time>
                  {slot.reservation ? (
                    <div className="rounded-lg bg-[#edf5ff] px-3 py-2 text-sm">
                      <p className="font-semibold">{customers[slot.reservation.customer]}</p>
                      <p className="text-[#4e6074]">
                        {serviceName(slot.reservation.service)} · Confirmada
                      </p>
                    </div>
                  ) : (
                    <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-[#4e6074]">Horário livre</span>
                      {!booked ? (
                        <button
                          className="demo-secondary"
                          type="button"
                          aria-label={'Registrar pedido de Rafael às ' + slot.time}
                          onClick={() => registerRequest(slot.time)}
                        >
                          Registrar pedido
                        </button>
                      ) : null}
                    </div>
                  )}
                </li>
              ))
            ) : firstDay ? (
              <li className="py-3 text-sm text-[#4e6074]">
                Sem horários de atendimento nessa data.
              </li>
            ) : null}
          </ul>
          <p role="status" className="mt-3 text-sm font-semibold text-[#174690]">
            {feedback}
          </p>
        </section>

        <div className="grid gap-5">
          <section className="demo-panel" id="mensagens" aria-labelledby="mensagens-titulo">
            <h2 id="mensagens-titulo" className="text-xl font-bold tracking-tight">
              Mensagens e lembretes
            </h2>
            <blockquote className="mt-4 rounded-xl bg-[#edf5ff] p-4 text-sm">
              <p className="font-bold">Rafael Lima</p>
              <p className="mt-1">Olá! Gostaria de marcar uma avaliação odontológica pela manhã.</p>
            </blockquote>
            {booked ? (
              <>
                <p className="mt-3 text-sm font-semibold text-[#174690]">
                  Pedido confirmado para {dateLabel(booked.date)}, às {booked.time}.
                </p>
                <button
                  type="button"
                  className="demo-secondary mt-3"
                  disabled={reminder}
                  onClick={() => setReminder(true)}
                >
                  Simular lembrete
                </button>
                <p role="status" className="mt-2 text-sm text-[#4e6074]">
                  {reminder ? (
                    <>
                      Prévia para Rafael. Sua avaliação na Clínica Horizonte está confirmada para
                      {dateLabel(booked.date)}, às {booked.time}.
                    </>
                  ) : null}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-[#4e6074]">
                Selecione um horário livre na agenda para registrar este pedido.
              </p>
            )}
          </section>

          <section className="demo-panel" id="gastos" aria-labelledby="gastos-titulo">
            <h2 id="gastos-titulo" className="text-xl font-bold tracking-tight">
              Gastos
            </h2>
            <label className="mt-3 grid gap-1.5 text-sm font-semibold">
              Período
              <select
                className="demo-field"
                value={expensePeriod}
                onChange={(event) => setExpensePeriod(event.target.value)}
              >
                <option value="current">Este mês</option>
                <option value="previous">Mês anterior</option>
              </select>
            </label>
            <dl className="mt-3 divide-y divide-[#dce8f4] text-sm">
              {expenseItems.map((expense) => (
                <div key={expense.label} className="flex flex-wrap justify-between gap-x-2 py-2">
                  <dt>{expense.label}</dt>
                  <dd className="tabular-nums">{currency(expense.amount)}</dd>
                </div>
              ))}
              <div className="flex flex-wrap justify-between gap-x-2 py-2 font-bold">
                <dt>Total do período</dt>
                <dd className="tabular-nums">{currency(expenseTotal)}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </DemoShell>
  );
}
