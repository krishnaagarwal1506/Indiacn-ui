import { Download } from 'lucide-react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { SubsectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Body2 } from '@/components/ui/typography';

import type { ISchemeDate, ISchemeDownload } from '@/components/blocks/scheme-website/types';

interface IDatesAndDownloadsProps {
  dates: ISchemeDate[];
  downloads: ISchemeDownload[];
}

/** Key dates beside the guidelines and forms. */
function DatesAndDownloads({ dates, downloads }: IDatesAndDownloadsProps) {
  return (
    <PageSection title='Dates and documents' className='bg-neutral-0'>
      <div className='grid gap-4 md:grid-cols-2'>
        <Card className='gap-3 p-6'>
          <SubsectionTitle>Key dates</SubsectionTitle>
          <dl className='m-0 flex flex-col divide-y divide-neutral-100'>
            {dates.map(({ label, date, dateTime }) => (
              <div
                key={label}
                className='flex flex-wrap items-baseline justify-between gap-x-4 py-3'
              >
                <dt>
                  <Body2 className='m-0 text-neutral-700'>{label}</Body2>
                </dt>
                <dd className='m-0'>
                  <Body2 className='text-neutral m-0 font-semibold'>
                    <time dateTime={dateTime}>{date}</time>
                  </Body2>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className='gap-3 p-6'>
          <SubsectionTitle>Guidelines and forms</SubsectionTitle>
          <ul className='m-0 flex list-none flex-col divide-y divide-neutral-100 p-0'>
            {downloads.map(({ title, href, note }) => (
              <li
                key={title}
                className='flex flex-wrap items-baseline justify-between gap-x-4 py-3'
              >
                <Link href={href} prefixIcon={<Download aria-hidden />}>
                  {title}
                </Link>
                <Body2 className='m-0 text-neutral-700'>{note}</Body2>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </PageSection>
  );
}

export { DatesAndDownloads };
