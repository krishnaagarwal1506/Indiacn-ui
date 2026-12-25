'use client';

import { ChangeEvent, useState } from 'react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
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
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { IToken } from '@/components/blocks/service-centre-dashboard/types';

/** Slips that are waiting, in the order they are called. */
function WaitingList({ tokens }: { tokens: IToken[] }) {
  const [service, setService] = useState('');
  const services = [...new Set(tokens.map(token => token.service))].sort();
  // The last slip of a service can be called while it is chosen.
  const filter = services.includes(service) ? service : '';
  const rows = tokens
    .map((token, index) => ({ ...token, place: index + 1 }))
    .filter(token => !filter || token.service === filter);
  const handleService = (event: ChangeEvent<HTMLSelectElement>) => setService(event.target.value);

  return (
    <section className='flex min-w-0 flex-col gap-4'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <SectionTitle>Waiting</SectionTitle>
        <div className='mobile:w-full w-64'>
          <FormField label='Service'>
            <Select value={filter} onChange={handleService}>
              <option value=''>All services</option>
              {services.map(name => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>
      {rows.length === 0 ? (
        <Body2 className='bg-neutral-0 m-0 rounded-xl border border-neutral-100 p-6 text-neutral-700'>
          Nobody is waiting.
        </Body2>
      ) : (
        <Table className='min-w-[34rem]'>
          <TableCaption className='sr-only'>Slips waiting, next one first</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Token</TableHead>
              <TableHead>Place</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Taken at</TableHead>
              <TableHead>Priority</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ id, place, service: name, takenAt, priority }) => (
              <TableRow key={id}>
                <TableRowHeader className='tabular-nums'>{id}</TableRowHeader>
                <TableCell className='tabular-nums'>{place}</TableCell>
                <TableCell>{name}</TableCell>
                <TableCell className='whitespace-nowrap'>{takenAt}</TableCell>
                <td className='px-4 py-3 align-middle'>
                  {priority ? <Tag color='info'>Priority</Tag> : <Body2 className='m-0'>No</Body2>}
                </td>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

export { WaitingList };
