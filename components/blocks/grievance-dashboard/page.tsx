import { CategoryChart } from '@/components/blocks/grievance-dashboard/category-chart';
import {
  CATEGORIES,
  CLOSED,
  ESCALATED,
  HEADER,
  LIMIT_DAYS,
  NAV,
  OFFICES,
  USER,
} from '@/components/blocks/grievance-dashboard/data';
import { EscalationList } from '@/components/blocks/grievance-dashboard/escalation-list';
import { GrievanceStats } from '@/components/blocks/grievance-dashboard/grievance-stats';
import { OfficeTable } from '@/components/blocks/grievance-dashboard/office-table';
import { DashboardShell } from '@/components/blocks/portal-shell/dashboard-shell';
import { PageHeading } from '@/components/blocks/portal-shell/page-heading';
import { SignOutButton } from '@/components/blocks/portal-shell/sign-out-button';

/** Open and overdue grievances of a district. Replace the sample data with your own. */
export default function Page() {
  return (
    <DashboardShell header={HEADER} nav={NAV} user={USER} navFooter={<SignOutButton />}>
      <PageHeading
        title='Grievances'
        description='Sample figures for April 2026, all departments of the district.'
      />
      <GrievanceStats offices={OFFICES} closed={CLOSED} limitDays={LIMIT_DAYS} />
      <div className='grid gap-4 xl:grid-cols-2'>
        <EscalationList grievances={ESCALATED} />
        <CategoryChart categories={CATEGORIES} />
      </div>
      <OfficeTable offices={OFFICES} limitDays={LIMIT_DAYS} />
    </DashboardShell>
  );
}
