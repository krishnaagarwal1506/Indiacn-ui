import { Download } from 'lucide-react';

import { formatDate, isClosed, KINDS } from '@/components/blocks/notice-board/utils';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { INotice } from '@/components/blocks/notice-board/types';

/** One notice, with its document and its last date. */
function NoticeItem({ notice, today }: { notice: INotice; today: string }) {
  const { title, kind, reference, department, published, closes, href, note } = notice;
  const closed = isClosed(notice, today);

  return (
    <Card className='gap-3 p-5'>
      <div className='flex flex-wrap gap-2'>
        <Tag size='s'>{KINDS.find(({ value }) => value === kind)?.label}</Tag>
        {closes && (
          <Tag size='s' color={closed ? 'neutral' : 'success'}>
            {closed ? `Closed on ${formatDate(closes)}` : `Open until ${formatDate(closes)}`}
          </Tag>
        )}
      </div>
      <div className='flex flex-col gap-1'>
        <SectionTitle>{title}</SectionTitle>
        <Body2 className='m-0 text-neutral-700'>
          {department} · {reference} · Published{' '}
          <time dateTime={published}>{formatDate(published)}</time>
        </Body2>
      </div>
      <Link
        href={href}
        prefixIcon={<Download aria-hidden />}
        aria-label={`Download ${title}, ${note}`}
        className='self-start'
      >
        Download ({note})
      </Link>
    </Card>
  );
}

export { NoticeItem };
