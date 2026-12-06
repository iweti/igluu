import { Component, input } from '@angular/core';

@Component({
  selector: 'igluu-opening-hours',
  host: { class: 'block' },
  template: `
    <section
      id="horarios"
      class="rounded-site-panel bg-site-panel p-[clamp(1.2rem,3vw,2rem)]"
      aria-labelledby="titulo-horarios"
    >
      <h2
        id="titulo-horarios"
        class="font-heading mb-[0.85rem] text-[length:clamp(1.45rem,3vw,2rem)] leading-[1.15] font-semibold"
      >
        Horário de atendimento
      </h2>
      <dl>
        <dt class="font-bold">{{ days() }}</dt>
        <dd>{{ hours() }}</dd>
      </dl>
    </section>
  `,
})
export class OpeningHours {
  readonly days = input.required<string>();
  readonly hours = input.required<string>();
}
