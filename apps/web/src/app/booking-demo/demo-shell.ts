import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'igluu-demo-shell',
  imports: [RouterLink],
  template: `
    <div class="min-h-svh bg-[#f4f8ff] text-[#10243a]">
      <header class="border-b border-[#dce8f4] bg-white">
        <div class="site-container flex min-h-18 flex-wrap items-center justify-between gap-3 py-3">
          <div class="flex items-center gap-2.5">
            <img src="/assets/igluu.svg" width="36" height="36" alt="" />
            <span class="text-[1.75rem] leading-none font-bold tracking-[-0.075em]">igluu</span>
          </div>
          <a class="demo-secondary" routerLink="/agendamento">Trocar perfil</a>
        </div>
      </header>
      <main class="site-container py-9 sm:py-12">
        <div class="mb-7">
          <p class="mb-2 text-sm font-semibold text-[#174690]">Demonstração · Clínica Horizonte</p>
          <h1 class="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {{ heading() }}
          </h1>
          <p class="mt-3 max-w-2xl text-[#4e6074]">
            {{ description() }} Os dados são fictícios e as reservas de teste ficam nesta aba.
          </p>
        </div>
        <ng-content />
      </main>
    </div>
  `,
})
export class DemoShell {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
