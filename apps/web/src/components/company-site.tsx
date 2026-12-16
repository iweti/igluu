import type { Company } from '@/lib/companies';
import { AuroraJardins } from './aurora-jardins';
import { StudioAurora } from './studio-aurora';

export function CompanySite({ company }: { company: Company }) {
  return company.slug === 'studio-aurora' ? (
    <StudioAurora company={company} />
  ) : (
    <AuroraJardins company={company} />
  );
}
