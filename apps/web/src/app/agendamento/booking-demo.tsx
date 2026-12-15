'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

const storageKey = 'igluu-booking-demo-v1';

export const clinic = 'Clínica Horizonte';
export const services = [
  { id: 'avaliacao', name: 'Avaliação odontológica' },
  { id: 'limpeza', name: 'Limpeza dental' },
];
export const professionals = [
  { id: 'ana', name: 'Dra. Ana Martins' },
  { id: 'bruno', name: 'Dr. Bruno Alves' },
];
export const customers = {
  mariana: 'Mariana Costa',
  rafael: 'Rafael Lima',
  clara: 'Clara Souza',
};
const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];

interface Reservation {
  date: string;
  time: string;
  service: string;
  professional: string;
  customer: keyof typeof customers;
}

function dateInSaoPaulo() {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((value) => value.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function weekDay(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

function initialDate() {
  const first = new Date(`${dateInSaoPaulo()}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() + 1);
  if (first.getUTCDay() === 0) first.setUTCDate(first.getUTCDate() + 1);
  return first.toISOString().slice(0, 10);
}

export function professionalName(id: string) {
  return professionals.find((professional) => professional.id === id)?.name;
}

export function serviceName(id: string) {
  return services.find((service) => service.id === id)?.name;
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

export function reservationId(reservation: Reservation) {
  return `${reservation.date}-${reservation.professional}-${reservation.time}`;
}

function validReservation(value: unknown): value is Reservation {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Reservation>;
  return (
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    Number.isFinite(weekDay(item.date)) &&
    typeof item.time === 'string' &&
    times.includes(item.time) &&
    professionals.some((professional) => professional.id === item.professional) &&
    services.some((service) => service.id === item.service) &&
    typeof item.customer === 'string' &&
    Object.hasOwn(customers, item.customer)
  );
}

interface Demo {
  firstDay: string;
  reservations: Reservation[];
  daySlots: (date: string, professional: string) => { time: string; reservation?: Reservation }[];
  reserve: (next: Reservation) => boolean;
}

const DemoContext = createContext<Demo | null>(null);

export function BookingDemoProvider({ children }: { children: ReactNode }) {
  const [demo, setDemo] = useState({ firstDay: '', reservations: [] as Reservation[] });
  const { firstDay, reservations } = demo;

  useEffect(() => {
    const date = initialDate();
    const initial: Reservation[] = [
      { date, time: '09:30', service: 'limpeza', professional: 'ana', customer: 'clara' },
      { date, time: '11:00', service: 'avaliacao', professional: 'bruno', customer: 'mariana' },
    ];
    let reservations = initial;
    try {
      const raw = sessionStorage.getItem(storageKey);
      const saved: unknown = raw ? JSON.parse(raw) : null;
      if (Array.isArray(saved)) reservations = saved.filter(validReservation);
    } catch {
      // Use the initial reservations if storage is unavailable.
    }
    setDemo({ firstDay: date, reservations });
  }, []);

  function daySlots(date: string, professional: string) {
    if (!firstDay || date < firstDay || !Number.isFinite(weekDay(date)) || weekDay(date) === 0) {
      return [];
    }
    const occupied = new Map(
      reservations
        .filter((item) => item.date === date && item.professional === professional)
        .map((item) => [item.time, item]),
    );
    return times.map((time) => ({ time, reservation: occupied.get(time) }));
  }

  function reserve(next: Reservation) {
    if (
      !validReservation(next) ||
      (next.customer === 'rafael' && reservations.some((item) => item.customer === 'rafael')) ||
      !daySlots(next.date, next.professional).some(
        (slot) => slot.time === next.time && !slot.reservation,
      )
    ) {
      return false;
    }

    const updated = [...reservations, next];
    setDemo({ firstDay, reservations: updated });
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // The shared layout keeps reservations in memory when storage is unavailable.
    }
    return true;
  }

  return (
    <DemoContext.Provider value={{ firstDay, reservations, daySlots, reserve }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useBookingDemo() {
  const demo = useContext(DemoContext);
  if (!demo) throw new Error('BookingDemoProvider ausente.');
  return demo;
}
