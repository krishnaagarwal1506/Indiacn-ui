import { HEADER, NOTICES, TODAY } from '@/components/blocks/notice-board/data';
import { NoticeList } from '@/components/blocks/notice-board/notice-list';
import { PageHeading } from '@/components/blocks/portal-shell/page-heading';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { PortalShell } from '@/components/blocks/portal-shell/portal-shell';

/** Tenders, jobs, circulars and public notices of a department. Replace the sample data. */
export default function Page() {
  return (
    <PortalShell
      header={<PortalHeader {...HEADER} />}
      mainClassName='flex max-w-4xl flex-col gap-6'
    >
      <PageHeading
        title='Notices'
        description='Tenders, recruitment, circulars and public notices of the department.'
      />
      <NoticeList notices={NOTICES} today={TODAY} />
    </PortalShell>
  );
}
