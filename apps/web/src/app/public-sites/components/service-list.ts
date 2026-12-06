import { Component, input } from '@angular/core';

@Component({
  selector: 'igluu-service-list',
  host: { class: 'block' },
  template: `
    <section id="servicos" aria-labelledby="titulo-servicos">
      <h2
        id="titulo-servicos"
        class="font-heading mb-3 text-[length:clamp(1.9rem,4vw,2.75rem)] leading-[1.1] font-semibold"
      >
        {{ heading() }}
      </h2>
      <ul role="list">
        @for (service of services(); track service) {
          <li class="border-site-line border-be py-[0.65rem]">{{ service }}</li>
        }
      </ul>
    </section>
  `,
})
export class ServiceList {
  readonly heading = input('Serviços');
  readonly services = input.required<readonly string[]>();
}
