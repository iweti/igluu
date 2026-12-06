import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'igluu-site-shell',
  imports: [RouterLink],
  host: { class: 'bg-site-bg text-site-text block min-h-screen' },
  template: `
    <a
      class="bg-site-action-bg text-site-action-text absolute start-2 top-2 z-1 -translate-y-[200%] px-3 py-2 focus:translate-y-0"
      [routerLink]="[]"
      fragment="conteudo"
    >
      Ir para o conteúdo
    </a>
    <header class="border-site-line border-be">
      <div
        class="site-container flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-[0.45rem]"
      >
        <p class="font-heading text-[1.3rem] font-bold">{{ name() }}</p>
        <nav
          class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1"
          aria-label="Navegação do estabelecimento"
        >
          <a
            class="inline-flex min-h-11 items-center font-semibold underline-offset-[0.2em] hover:underline"
            [routerLink]="[]"
            fragment="servicos"
          >
            Serviços
          </a>
          <a
            class="inline-flex min-h-11 items-center font-semibold underline-offset-[0.2em] hover:underline"
            [routerLink]="[]"
            fragment="horarios"
          >
            Horários
          </a>
        </nav>
      </div>
    </header>
    <main id="conteudo" tabindex="-1"><ng-content /></main>
    <footer class="border-site-line border-bs">
      <div
        class="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5 text-[0.9rem]"
      >
        <p>{{ name() }} · {{ location() }}</p>
        <p>Site demonstrativo Igluu</p>
      </div>
    </footer>
  `,
})
export class SiteShell {
  readonly name = input.required<string>();
  readonly location = input.required<string>();
}
