import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { BookingDemoProvider } from './booking-demo';

export const metadata: Metadata = { title: 'Agendamento · Igluu' };

export default function BookingLayout({ children }: { children: ReactNode }) {
  return <BookingDemoProvider>{children}</BookingDemoProvider>;
}
