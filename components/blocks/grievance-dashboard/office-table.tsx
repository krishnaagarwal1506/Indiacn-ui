import { SectionTitle } from '@/components/blocks/portal-shell/titles';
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

import type { IGrievanceOffice } from '@/components/blocks/grievance-dashboard/types';

interface IOfficeTableProps {
  offices: IGrievanceOffice[];
  /** Allowed days to close a grievance. */
  limitDays: number;
}

/** How each office is doing, the most overdue first. */
function OfficeTable({ offices, limitDays }: IOfficeTableProps) {
  const sorted = [...offices].sort((a, b) => b.overdue - a.overdue);

  return (
    <section className='flex min-w-0 flex-col gap-4'>
      <SectionTitle>Offices</SectionTitle>
      <Table className='min-w-[40rem]'>
        <TableCaption className='sr-only'>
          Open grievances by office, most overdue first
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Office</TableHead>
            <TableHead className='text-end'>Open</TableHead>
            <TableHead className='text-end'>Overdue</TableHead>
            <TableHead className='text-end'>Average time to close</TableHead>
            <TableHead>Against the {limitDays}-day limit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map(({ id, name, open, overdue, averageDays }) => (
            <TableRow key={id}>
              <TableRowHeader>{name}</TableRowHeader>
              <TableCell className='text-end tabular-nums'>{open}</TableCell>
              <TableCell className='text-end tabular-nums'>{overdue}</TableCell>
              <TableCell className='text-end tabular-nums'>{averageDays} days</TableCell>
              <td className='px-4 py-3 align-middle'>
                {averageDays > limitDays ? (
                  <Tag color='error'>Over the limit</Tag>
                ) : (
                  <Tag color='success'>Within the limit</Tag>
                )}
              </td>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

export { OfficeTable };
