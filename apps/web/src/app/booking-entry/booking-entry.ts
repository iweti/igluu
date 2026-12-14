import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

const profiles = [
  {
    id: 'cliente',
    title: 'Sou cliente',
    description: 'Quero encontrar um horário ou consultar minhas reservas.',
    action: 'Entrar como cliente',
  },
  {
    id: 'prestador',
    title: 'Sou prestador',
    description: 'Quero administrar os horários e atendimentos da minha empresa.',
    action: 'Entrar como prestador',
  },
] as const;

@Component({
  imports: [RouterLink],
  templateUrl: './booking-entry.html',
})
export class BookingEntry {
  protected readonly profiles = profiles;
  protected readonly selectedProfile = signal<(typeof profiles)[number] | null>(null);
}
