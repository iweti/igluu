import type { ReactNode } from 'react';
import type { Company } from '@/lib/companies';

export function SiteShell({ company, children }: { company: Company; children: ReactNode }) {
  return (
    <div className="bg-site-bg text-site-text min-h-screen" data-site-theme={company.slug}>
      <a
        className="bg-site-action-bg text-site-action-text absolute start-2 top-2 z-1 -translate-y-[200%] px-3 py-2 focus:translate-y-0"
        href="#conteudo"
      >
        Ir para o conteúdo
      </a>
      <header className="border-site-line border-be">
        <div className="site-container flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-[0.45rem]">
          <p className="font-heading text-[1.3rem] font-bold">{company.name}</p>
          <nav
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1"
            aria-label="Navegação do estabelecimento"
          >
            <a
              className="inline-flex min-h-11 items-center font-semibold underline-offset-[0.2em] hover:underline"
              href="#servicos"
            >
              Serviços
            </a>
            <a
              className="inline-flex min-h-11 items-center font-semibold underline-offset-[0.2em] hover:underline"
              href="#horarios"
            >
              Horários
            </a>
            <a
              className="inline-flex min-h-11 items-center font-semibold underline-offset-[0.2em] hover:underline"
              href="#contato"
            >
              Contato
            </a>
          </nav>
        </div>
      </header>
      <main id="conteudo" tabIndex={-1}>
        {children}
        <section
          id="contato"
          aria-labelledby="titulo-contato"
          className="border-site-line border-bs"
        >
          <div className="site-container py-8">
            <h2
              id="titulo-contato"
              className="font-heading mb-3 text-[length:clamp(1.9rem,4vw,2.75rem)] leading-[1.15] font-semibold"
            >
              Contato
            </h2>
            <a className="underline underline-offset-4" href={`mailto:${company.contactEmail}`}>
              {company.contactEmail}
            </a>
            <p className="mt-1 text-sm">Endereço de e-mail demonstrativo.</p>
          </div>
        </section>
      </main>
      <footer className="border-site-line border-bs">
        <div className="site-container flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5 text-[0.9rem]">
          <p>
            {company.name} · {company.location}
          </p>
          <p>Site demonstrativo Igluu</p>
        </div>
      </footer>
    </div>
  );
}

export function ServiceList({
  heading = 'Serviços',
  services,
}: {
  heading?: string;
  services: readonly string[];
}) {
  return (
    <section id="servicos" aria-labelledby="titulo-servicos">
      <h2
        id="titulo-servicos"
        className="font-heading mb-3 text-[length:clamp(1.9rem,4vw,2.75rem)] leading-[1.1] font-semibold"
      >
        {heading}
      </h2>
      <ul role="list">
        {services.map((service) => (
          <li key={service} className="border-site-line border-be py-[0.65rem]">
            {service}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function OpeningHours({ hours }: { hours: string }) {
  return (
    <section
      id="horarios"
      className="rounded-site-panel bg-site-panel p-[clamp(1.2rem,3vw,2rem)]"
      aria-labelledby="titulo-horarios"
    >
      <h2
        id="titulo-horarios"
        className="font-heading mb-[0.85rem] text-[length:clamp(1.45rem,3vw,2rem)] leading-[1.15] font-semibold"
      >
        Horário de atendimento
      </h2>
      <dl>
        <dt className="font-bold">Segunda a sábado</dt>
        <dd>{hours}</dd>
      </dl>
    </section>
  );
}
