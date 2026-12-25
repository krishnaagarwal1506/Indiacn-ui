'use client';

import { ReactNode, useState } from 'react';

import { ConsentStatus } from '@/components/blocks/consent-capture/consent-status';
import { FlowHeader, FlowShell } from '@/components/blocks/portal-shell/flow-shell';
import { Chip, ChipGroup } from '@/components/ui/chip';
import { Link } from '@/components/ui/link';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowHeader,
} from '@/components/ui/table';

import type { TConsentStatus, TShellProps } from '@/components/blocks/consent-capture/types';

interface IConsentRecord {
  id: string;
  scheme: string;
  /** Who got the data. */
  recipient: string;
  /** What was shared. */
  data: string;
  /** Already formatted. */
  givenOn: string;
  status: TConsentStatus;
  /** Page of this consent. */
  href?: string;
}

interface IConsentHistoryProps extends TShellProps {
  records: IConsentRecord[];
  title?: string;
  description?: ReactNode;
  backHref?: string;
  /** A PDF of the history, made by your server. */
  downloadHref?: string;
}

const ALL_SCHEMES = 'All';

/** Every consent the citizen has given, with a filter by scheme. */
function ConsentHistory({
  records,
  title = 'Consent history',
  description = 'All your data sharing consents for government schemes.',
  backHref,
  downloadHref,
  size = 'l',
  ...shell
}: IConsentHistoryProps) {
  const [scheme, setScheme] = useState(ALL_SCHEMES);
  const schemes = [ALL_SCHEMES, ...new Set(records.map(record => record.scheme))];
  const shown =
    scheme === ALL_SCHEMES ? records : records.filter(record => record.scheme === scheme);
  const hasLinks = records.some(record => record.href);

  return (
    <FlowShell size={size} {...shell}>
      {backHref && (
        <Link size='s' href={backHref}>
          Back
        </Link>
      )}
      <FlowHeader title={title} description={description} />
      {schemes.length > 2 && (
        <ChipGroup
          type='choice'
          aria-label='Filter by scheme'
          value={scheme}
          onValueChange={setScheme}
        >
          {schemes.map(name => (
            <Chip key={name} value={name}>
              {name}
            </Chip>
          ))}
        </ChipGroup>
      )}
      <Table>
        <TableCaption className='sr-only'>Consents you have given</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Shared with</TableHead>
            <TableHead>Scheme</TableHead>
            <TableHead>Data shared</TableHead>
            <TableHead>Date given</TableHead>
            <TableHead>Status</TableHead>
            {hasLinks && <TableHead>Action</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map(record => (
            <TableRow key={record.id}>
              <TableRowHeader>{record.recipient}</TableRowHeader>
              <TableCell>{record.scheme}</TableCell>
              <TableCell>{record.data}</TableCell>
              <TableCell className='whitespace-nowrap'>{record.givenOn}</TableCell>
              <TableCell>
                <ConsentStatus status={record.status} />
              </TableCell>
              {hasLinks && (
                <TableCell>
                  {record.href && (
                    <Link
                      size='s'
                      href={record.href}
                      aria-label={`View consent for ${record.recipient}, ${record.scheme}`}
                    >
                      View
                    </Link>
                  )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div role='status' className='text-sm text-neutral-700'>
          {`Showing ${shown.length} of ${records.length} consents`}
        </div>
        {downloadHref && (
          <Link size='s' href={downloadHref} download>
            Download consent history (PDF)
          </Link>
        )}
      </div>
    </FlowShell>
  );
}

export type { IConsentHistoryProps, IConsentRecord };
export { ConsentHistory };
