import { CertificateList } from '@/components/blocks/fund-dashboard/certificate-list';
import {
  CERTIFICATES,
  HEADER,
  MONTHS,
  NAV,
  SCHEMES,
  USER,
} from '@/components/blocks/fund-dashboard/data';
import { FundStats } from '@/components/blocks/fund-dashboard/fund-stats';
import { SchemeTable } from '@/components/blocks/fund-dashboard/scheme-table';
import { SpendingChart } from '@/components/blocks/fund-dashboard/spending-chart';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageHeading } from '@/components/blocks/portal-shell/page-heading';
import { SignOutButton } from '@/components/blocks/portal-shell/sign-out-button';

/** Budget, releases and use of scheme money. Replace the sample data with your own. */
export default function Page() {
  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={<SignOutButton />}>
      <PageHeading
        title='Scheme funds'
        description='Sample figures for 2025-26, in crore rupees. Updated 31 March 2026.'
      />
      <FundStats schemes={SCHEMES} certificates={CERTIFICATES} />
      <div className='grid gap-4 xl:grid-cols-2'>
        <SpendingChart months={MONTHS} />
        <CertificateList certificates={CERTIFICATES} />
      </div>
      <SchemeTable schemes={SCHEMES} />
    </DashboardShell>
  );
}
