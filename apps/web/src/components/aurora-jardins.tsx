import Image from 'next/image';
import type { Company } from '@/lib/companies';
import { OpeningHours, ServiceList, SiteShell } from './public-site';

const services = ['Corte & finalização', 'Limpeza de pele'];

export function AuroraJardins({ company }: { company: Company }) {
  return (
    <SiteShell company={company}>
      <div className="site-container grid justify-items-center gap-[0.85rem] pt-[clamp(2.15rem,6vw,4.75rem)] pb-[clamp(1.6rem,4vw,2.6rem)] text-center">
        <p className="site-kicker">Salão e estética · Jardins, São Paulo</p>
        <h1 className="font-heading text-[length:clamp(2.9rem,8vw,6.25rem)] leading-none font-normal tracking-[-0.045em]">
          {company.name}
        </h1>
        <p className="max-w-[38ch] text-[1.05rem]">
          Corte com finalização personalizada e cuidados com a pele.
        </p>
        <a className="site-action" href="#servicos">
          Conhecer os cuidados
        </a>
      </div>

      <div className="site-container">
        <Image
          unoptimized
          className="h-auto min-h-44 w-full rounded-[min(4vw,2.25rem)] object-cover"
          src="/assets/aurora-jardins.webp"
          alt=""
          width={1080}
          height={336}
          loading="eager"
          fetchPriority="high"
        />
      </div>

      <div className="site-container grid grid-cols-1 items-start gap-[clamp(1.5rem,5vw,4rem)] pt-[clamp(1.8rem,5vw,3.25rem)] pb-[clamp(2.5rem,7vw,5rem)] site-wide:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <OpeningHours hours="Das 9h às 18h" />
        <ServiceList heading="Cabelo e pele" services={services} />
      </div>
    </SiteShell>
  );
}
