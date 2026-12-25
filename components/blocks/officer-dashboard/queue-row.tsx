'use client';

import { isDecided, STATUS } from '@/components/blocks/officer-dashboard/utils';
import { Checkbox } from '@/components/ui/checkbox';
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from '@/components/ui/dropdown';
import { Link } from '@/components/ui/link';
import { SlaBadge, type TSlaStatus } from '@/components/ui/sla-progress';
import { TableCell, TableRow, TableRowHeader } from '@/components/ui/table';
import { Tag } from '@/components/ui/tag';

import type {
  IQueueApplication,
  IQueueRowAction,
} from '@/components/blocks/officer-dashboard/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 2026-04-10 as 10 Apr 2026. The same on server and client in every locale. */
function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** What the SLA badge says for an application. */
function getSla(
  application: IQueueApplication,
  dueSoonDays: number,
): { label: string; statusLabel: string; status: TSlaStatus } {
  const { daysLeft } = application;
  if (isDecided(application))
    return { label: 'Closed', statusLabel: 'Decided', status: 'disabled' };
  const days = `${Math.abs(daysLeft)} ${Math.abs(daysLeft) === 1 ? 'day' : 'days'}`;
  if (daysLeft < 0) {
    return { label: `${days} overdue`, statusLabel: 'SLA breached', status: 'error' };
  }
  const label = daysLeft === 0 ? 'Due today' : `${days} left`;
  return daysLeft <= dueSoonDays
    ? { label, statusLabel: 'Due soon', status: 'warning' }
    : { label, statusLabel: 'On track', status: 'success' };
}

interface IQueueRowProps {
  application: IQueueApplication;
  selected: boolean;
  dueSoonDays: number;
  /** Id of the menu button, so focus can return to it. */
  menuId: string;
  rowActions: IQueueRowAction[];
  onSelectedChange: (id: string, selected: boolean) => void;
  onAssign: (id: string, menuId: string) => void;
  onAction: (action: IQueueRowAction, application: IQueueApplication) => void;
}

/** One application in the queue. */
function QueueRow({
  application,
  selected,
  dueSoonDays,
  menuId,
  rowActions,
  onSelectedChange,
  onAssign,
  onAction,
}: IQueueRowProps) {
  const { id, applicant, service, receivedOn, status, href, assignedTo } = application;
  const decided = isDecided(application);
  const handleCheckedChange = (next: boolean | 'indeterminate') =>
    onSelectedChange(id, next === true);
  const handleAssign = () => onAssign(id, menuId);

  return (
    <TableRow selected={selected}>
      <TableCell className='w-12 pe-0'>
        <Checkbox
          checked={selected}
          disabled={decided}
          onCheckedChange={handleCheckedChange}
          aria-label={`Select ${id}`}
          className='mobile:after:absolute mobile:after:-inset-2.5'
        />
      </TableCell>
      <TableRowHeader>
        <Link href={href} size='s' className='mobile:min-h-11 whitespace-nowrap'>
          {id}
        </Link>
      </TableRowHeader>
      <TableCell>{applicant}</TableCell>
      <TableCell>{service}</TableCell>
      <TableCell className='whitespace-nowrap'>{formatDate(receivedOn)}</TableCell>
      <TableCell>
        <SlaBadge {...getSla(application, dueSoonDays)} />
      </TableCell>
      <TableCell>
        <Tag color={STATUS[status].color}>{STATUS[status].label}</Tag>
      </TableCell>
      <TableCell>{assignedTo ?? 'Not assigned'}</TableCell>
      <TableCell className='w-16'>
        {!decided && (
          // Not modal: the menu can open a dialog, which locks the page itself.
          <Dropdown trigger='overflow' size='s' modal={false}>
            <DropdownTrigger
              id={menuId}
              aria-label={`Actions for ${id}`}
              className='mobile:size-11'
            />
            <DropdownContent align='end'>
              <DropdownItem onSelect={handleAssign}>Assign to an officer</DropdownItem>
              {rowActions.map(action => {
                const handleSelect = () => onAction(action, application);
                return (
                  <DropdownItem key={action.label} onSelect={handleSelect}>
                    {action.label}
                  </DropdownItem>
                );
              })}
            </DropdownContent>
          </Dropdown>
        )}
      </TableCell>
    </TableRow>
  );
}

export { QueueRow };
