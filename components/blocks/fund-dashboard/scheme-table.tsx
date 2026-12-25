import { formatCrore, shareOf } from '@/components/blocks/fund-dashboard/utils';
import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Progress } from '@/components/ui/progress';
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

import type { ISchemeFund } from '@/components/blocks/fund-dashboard/types';

/** Budget, releases and use of each scheme. */
function SchemeTable({ schemes }: { schemes: ISchemeFund[] }) {
  return (
    <section className='flex min-w-0 flex-col gap-4'>
      <SectionTitle>Schemes</SectionTitle>
      <Table className='min-w-[48rem]'>
        <TableCaption className='sr-only'>Budget, money released and money used</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Scheme</TableHead>
            <TableHead className='text-end'>Budget</TableHead>
            <TableHead className='text-end'>Released</TableHead>
            <TableHead className='text-end'>Used</TableHead>
            <TableHead className='w-1/4'>Used, of released</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schemes.map(({ id, name, allocated, released, used }) => {
            const share = shareOf(used, released);
            return (
              <TableRow key={id}>
                <TableRowHeader>{name}</TableRowHeader>
                {[allocated, released, used].map((amount, index) => (
                  <TableCell key={index} className='text-end whitespace-nowrap tabular-nums'>
                    {formatCrore(amount)}
                  </TableCell>
                ))}
                <td className='px-4 py-3 align-middle'>
                  <div className='flex items-center gap-3'>
                    <Progress
                      value={Math.min(share, 100)}
                      height='0.5rem'
                      aria-label={`${name}, used of released`}
                      className='min-w-20 flex-1'
                    />
                    <Body2 className='m-0 w-10 text-end tabular-nums'>{share}%</Body2>
                  </div>
                </td>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </section>
  );
}

export { SchemeTable };
