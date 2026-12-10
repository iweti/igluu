import { Component, signal } from '@angular/core';

const profiles = [
  {
    id: 'cliente',
    title: 'Sou cliente',
    description: 'Quero encontrar um horário ou consultar minhas reservas.',
    nextStep: 'A busca de horários e a consulta de reservas chegam nas próximas etapas.',
  },
  {
    id: 'prestador',
    title: 'Sou prestador',
    description: 'Quero administrar os horários e atendimentos da minha empresa.',
    nextStep: 'O acesso à gestão da empresa chega nas próximas etapas.',
  },
] as const;

@Component({
  templateUrl: './booking-entry.html',
})
export class BookingEntry {
  protected readonly profiles = profiles;
  protected readonly selectedProfile = signal<(typeof profiles)[number] | null>(null);
}
