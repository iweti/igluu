import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  BookingDemo,
  clinic,
  formatDate,
  professionals,
  reservationId,
  serviceName,
  services,
} from './booking-demo';
import { DemoShell } from './demo-shell';

@Component({
  imports: [DemoShell, RouterLink],
  templateUrl: './client-area.html',
})
export class ClientArea {
  private readonly demo = inject(BookingDemo);
  protected readonly clinic = clinic;
  protected readonly services = services;
  protected readonly professionals = professionals;
  protected readonly dateLabel = formatDate;
  protected readonly serviceName = serviceName;
  protected readonly reservationId = reservationId;
  protected readonly firstDay = this.demo.firstDay;
  protected readonly service = signal(services[0].id);
  protected readonly professional = signal(professionals[0].id);
  protected readonly date = linkedSignal(() => this.firstDay());
  protected readonly time = signal('');
  protected readonly feedback = signal('');
  protected readonly available = computed(() =>
    this.demo.daySlots(this.date(), this.professional()).filter((slot) => !slot.reservation),
  );
  protected readonly reservations = computed(() =>
    this.demo
      .reservations()
      .filter((item) => item.customer === 'mariana')
      .sort((first, second) =>
        `${first.date}${first.time}`.localeCompare(`${second.date}${second.time}`),
      ),
  );

  protected professionalName(id: string) {
    return professionals.find((item) => item.id === id)?.name;
  }

  protected clearTime() {
    this.time.set('');
    this.feedback.set('');
  }

  protected confirm() {
    const date = this.date();
    const time = this.time();
    const booked = this.demo.reserve({
      date,
      time,
      service: this.service(),
      professional: this.professional(),
      customer: 'mariana',
    });
    this.clearTime();
    this.feedback.set(
      booked
        ? `Reserva de teste confirmada para ${formatDate(date)}, às ${time}. Veja em Minhas reservas.`
        : 'Esse horário está indisponível. Selecione outro para continuar.',
    );
  }
}
