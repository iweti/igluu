import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingDemo, customers, formatDate, professionals, serviceName } from './booking-demo';
import { DemoShell } from './demo-shell';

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

@Component({
  imports: [DemoShell, RouterLink],
  templateUrl: './provider-area.html',
})
export class ProviderArea {
  private readonly demo = inject(BookingDemo);
  protected readonly professionals = professionals;
  protected readonly customers = customers;
  protected readonly dateLabel = formatDate;
  protected readonly serviceName = serviceName;
  protected readonly firstDay = this.demo.firstDay;
  protected readonly date = linkedSignal(() => this.firstDay());
  protected readonly professional = signal(professionals[0].id);
  protected readonly agenda = computed(() => this.demo.daySlots(this.date(), this.professional()));
  protected readonly request = computed(() =>
    this.demo.reservations().find((item) => item.customer === 'rafael'),
  );
  protected readonly feedback = signal('');
  protected readonly reminder = signal(false);
  protected readonly expensePeriod = signal('current');
  protected readonly expenseItems = computed(() =>
    this.expensePeriod() === 'previous' ? expenses.previous : expenses.current,
  );
  protected readonly expenseTotal = computed(() =>
    this.expenseItems().reduce((sum, expense) => sum + expense.amount, 0),
  );

  protected currency(cents: number) {
    return brl.format(cents / 100);
  }

  protected registerRequest(time: string) {
    const date = this.date();
    const booked = this.demo.reserve({
      date,
      time,
      service: 'avaliacao',
      professional: this.professional(),
      customer: 'rafael',
    });
    this.feedback.set(
      booked
        ? `Pedido de Rafael registrado em ${formatDate(date)}, às ${time}.`
        : 'Esse horário está indisponível ou o pedido já foi registrado.',
    );
  }
}
