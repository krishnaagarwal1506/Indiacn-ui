'use client';

import { ChangeEvent, useState } from 'react';

import { PageSection } from '@/components/blocks/portal-shell/page-section';
import { Link } from '@/components/ui/link';
import { Search } from '@/components/ui/search';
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
import { Body2 } from '@/components/ui/typography';

import type { IDistrictOffice } from '@/components/blocks/district-website/types';

/** Offices of the district, with a search over names, posts and addresses. */
function OfficeDirectory({ offices }: { offices: IDistrictOffice[] }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const rows = offices.filter(({ name, officer, address }) =>
    [name, officer, address].some(text => text.toLowerCase().includes(needle)),
  );
  const handleQuery = (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value);
  const handleClear = () => setQuery('');

  return (
    <PageSection title='Offices' description='Find an office of the district and call it.'>
      <div className='max-w-md'>
        <Search
          aria-label='Search offices'
          placeholder='Office, post or place'
          value={query}
          onChange={handleQuery}
          onClear={handleClear}
        />
      </div>
      <Body2 role='status' className='m-0 text-neutral-700'>
        {rows.length === 0
          ? 'No offices match. Try another word.'
          : `Showing ${rows.length} of ${offices.length} offices`}
      </Body2>
      {rows.length > 0 && (
        <Table className='min-w-[44rem]'>
          <TableCaption className='sr-only'>Offices of the district</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Office</TableHead>
              <TableHead>In charge</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Phone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ id, name, officer, address, phone }) => (
              <TableRow key={id}>
                <TableRowHeader>{name}</TableRowHeader>
                <TableCell>{officer}</TableCell>
                <TableCell>{address}</TableCell>
                <TableCell className='whitespace-nowrap'>
                  <Link
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    aria-label={`Call ${name}, ${phone}`}
                  >
                    {phone}
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </PageSection>
  );
}

export { OfficeDirectory };
