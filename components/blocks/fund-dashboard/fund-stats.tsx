import { Banknote, ChartPie, FileClock, Landmark } from 'lucide-react';

import { formatCrore, shareOf } from '@/components/blocks/fund-dashboard/utils';
import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

import type { IPendingCertificate, ISchemeFund } from '@/components/blocks/fund-dashboard/types';

interface IFundStatsProps {
  schemes: ISchemeFund[];
  certificates: IPendingCertificate[];
}

/** Key figures, worked out from the schemes. */
function FundStats({ schemes, certificates }: IFundStatsProps) {
  const sum = (key: 'allocated' | 'released' | 'used') =>
    schemes.reduce((total, scheme) => total + scheme[key], 0);
  const late = certificates.filter(certificate => certificate.late).length;

  return (
    <StatCardGroup aria-label='Key figures'>
      <StatCard value={formatCrore(sum('allocated'))} label='Budget' icon={<Landmark />} />
      <StatCard value={formatCrore(sum('released'))} label='Released' icon={<Banknote />} />
      <StatCard
        value={`${shareOf(sum('used'), sum('released'))}%`}
        label='Used, of what was released'
        icon={<ChartPie />}
      />
      <StatCard value={late} label='Certificates late' icon={<FileClock />} attention={late > 0} />
    </StatCardGroup>
  );
}

export { FundStats };
