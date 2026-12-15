import Link from 'next/link';
import type { ReactNode } from 'react';

export function DemoShell({
  heading,
  description,
  children,
}: {
  heading: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-[#f4f8ff] text-[#10243a]">
      <header className="border-b border-[#dce8f4] bg-white">
        <div className="site-container flex min-h-18 flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2.5">
            <img src="/assets/igluu.svg" width="36" height="36" alt="" />
            <span className="text-[1.75rem] leading-none font-bold tracking-[-0.075em]">igluu</span>
          </div>
          <Link className="demo-secondary" href="/agendamento">
            Trocar perfil
          </Link>
        </div>
      </header>
      <main className="site-container py-9 sm:py-12">
        <div className="mb-7">
          <p className="mb-2 text-sm font-semibold text-[#174690]">
            Demonstração · Clínica Horizonte
          </p>
          <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">{heading}</h1>
          <p className="mt-3 max-w-2xl text-[#4e6074]">
            {description} Os dados são fictícios e as reservas de teste ficam nesta aba.
          </p>
        </div>
        {children}
      </main>
    </div>
  );
}
