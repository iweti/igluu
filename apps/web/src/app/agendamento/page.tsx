'use client';

import Link from 'next/link';
import { useState } from 'react';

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

export default function BookingEntry() {
  const [profile, setProfile] = useState<(typeof profiles)[number] | null>(null);
  return (
    <div className="min-h-svh bg-[#f4f8ff] text-[#10243a]">
      <header className="border-b border-[#dce8f4] bg-white">
        <div className="site-container flex min-h-18 items-center gap-2.5">
          <img src="/assets/igluu.svg" width="36" height="36" alt="" />
          <span className="text-[1.75rem] leading-none font-bold tracking-[-0.075em]">igluu</span>
        </div>
      </header>

      <main className="site-container max-w-200 py-[clamp(3rem,8vw,6.5rem)]">
        <h1 className="text-center text-[clamp(2rem,5vw,3.4rem)] leading-[1.08] font-bold tracking-[-0.055em]">
          Como você quer usar o Igluu?
        </h1>

        <fieldset className="mt-8 min-w-0">
          <legend className="sr-only">Escolha seu perfil</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {profiles.map((profile) => (
              <label
                key={profile.id}
                className="relative grid cursor-pointer grid-cols-[1fr_auto] content-start items-start gap-x-3 gap-y-3 rounded-2xl border border-[#c5d7ec] bg-white p-6 shadow-sm hover:border-[#1459d9] has-checked:border-[#1459d9] has-checked:bg-[#edf5ff]"
              >
                <input
                  className="peer sr-only"
                  type="radio"
                  name="profile"
                  value={profile.id}
                  aria-labelledby={profile.id + '-titulo'}
                  aria-describedby={profile.id + '-descricao'}
                  onChange={() => setProfile(profile)}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1 rounded-[1.25rem] peer-focus-visible:ring-2 peer-focus-visible:ring-[#1459d9]"
                ></span>
                <span id={profile.id + '-titulo'} className="text-xl font-bold tracking-tight">
                  {profile.title}
                </span>
                <span
                  aria-hidden="true"
                  className="col-start-2 row-start-1 mt-1 size-5 rounded-full border-2 border-[#6b839b] peer-checked:border-[6px] peer-checked:border-[#1459d9]"
                ></span>
                <span
                  id={profile.id + '-descricao'}
                  className="col-span-2 text-sm leading-relaxed text-[#4e6074]"
                >
                  {profile.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex justify-center">
          {profile ? (
            <Link className="demo-primary" href={`/agendamento/${profile.id}`}>
              {profile.action}
            </Link>
          ) : (
            <button className="demo-primary" type="button" disabled>
              Entrar
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
