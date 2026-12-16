import Image from 'next/image';
import type { Company } from '@/lib/companies';
import { OpeningHours, ServiceList, SiteShell } from './public-site';

const services = ['Corte de cabelo', 'Barba & cuidado', 'Corte + barba', 'Design de sobrancelhas'];

export function StudioAurora({ company }: { company: Company }) {
  return (
    <SiteShell company={company}>
      <div className="site-container grid grid-cols-1 items-center gap-[clamp(1.5rem,5vw,4rem)] py-[clamp(2rem,6vw,5rem)] site-wide:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="grid gap-[0.9rem]">
          <p className="site-kicker">Barbearia · Centro, São Paulo</p>
          <h1 className="font-heading text-[length:clamp(2.9rem,7vw,5.75rem)] leading-[0.96] font-semibold tracking-[-0.055em]">
            {company.name}
          </h1>
          <p className="max-w-[32ch] text-[1.05rem]">
            Cortes clássicos e modernos, barba com toalha quente e design de sobrancelhas.
          </p>
          <a className="site-action" href="#contato">
            Falar com a barbearia
          </a>
        </div>
        <Image
          unoptimized
          className="aspect-[1.65] h-auto w-full rounded-[0.35rem] object-cover"
          src="/assets/studio-aurora.webp"
          alt=""
          width={1080}
          height={336}
          loading="eager"
          fetchPriority="high"
        />
      </div>

      <div className="site-container grid grid-cols-1 items-start gap-[clamp(1.5rem,5vw,4rem)] pt-2 pb-[clamp(2.5rem,6vw,4.5rem)] site-wide:grid-cols-[1.15fr_0.85fr]">
        <ServiceList services={services} />
        <OpeningHours hours="Das 9h às 19h" />
      </div>
    </SiteShell>
  );
}
