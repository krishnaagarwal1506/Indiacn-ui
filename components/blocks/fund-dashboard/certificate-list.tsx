import { formatCrore } from '@/components/blocks/fund-dashboard/utils';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Card } from '@/components/ui/card';
import { Link } from '@/components/ui/link';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { IPendingCertificate } from '@/components/blocks/fund-dashboard/types';

/** Utilisation certificates that offices still have to send. */
function CertificateList({ certificates }: { certificates: IPendingCertificate[] }) {
  return (
    <Card className='min-w-0 gap-4 p-5'>
      <SectionTitle>Utilisation certificates to come</SectionTitle>
      {certificates.length === 0 ? (
        <Body2 className='m-0 text-neutral-700'>Every certificate has been received.</Body2>
      ) : (
        <ul className='m-0 flex list-none flex-col divide-y divide-neutral-100 p-0'>
          {certificates.map(({ id, office, scheme, amount, due, late, href }) => (
            <li
              key={id}
              className='flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0 last:pb-0'
            >
              <div className='flex min-w-0 flex-col gap-0.5'>
                <Link href={href}>{office}</Link>
                <Body2 className='m-0 text-neutral-700'>
                  {scheme}, {formatCrore(amount)}
                </Body2>
              </div>
              <Tag color={late ? 'error' : 'neutral'} size='s'>
                {late ? `Late, was due ${due}` : `Due ${due}`}
              </Tag>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export { CertificateList };
