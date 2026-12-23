import { FileCheck } from 'lucide-react';

import { Link } from '@/components/ui/link';
import { SlaBadge, SlaCircle, SlaLinear } from '@/components/ui/sla-progress';
import { Tag } from '@/components/ui/tag';

const BADGES = [
  { status: 'default', statusLabel: 'On track' },
  { status: 'warning', statusLabel: 'Due today' },
  { status: 'error', statusLabel: 'Overdue' },
  { status: 'success', statusLabel: 'Completed' },
  { status: 'info', statusLabel: 'Under review' },
  { status: 'disabled', statusLabel: 'Not started' },
] as const;

export function SlaProgressDefault() {
  return (
    <SlaLinear
      className='max-w-md'
      title='Document verification'
      value={62}
      hint='8 days left'
      shape='rounded'
    />
  );
}

export function SlaProgressCircle() {
  return (
    <div className='flex flex-wrap items-start gap-10'>
      <SlaCircle
        value={62}
        metric={8}
        label='Verification'
        description='On track'
        tag={<Tag size='s'>In progress</Tag>}
      />
      <SlaCircle
        value={72}
        metric={3}
        status='warning'
        label='Field visit'
        description='Due soon'
        tag={
          <Tag size='s' color='warning'>
            Due soon
          </Tag>
        }
      />
      <SlaCircle
        value={96}
        metric={1}
        metricLabel='day left'
        status='error'
        label='Approval'
        description='About to miss the limit'
        tag={
          <Tag size='s' color='error'>
            At risk
          </Tag>
        }
      />
      <SlaCircle
        value={100}
        metric={0}
        status='success'
        label='Certificate'
        description='Issued on time'
        tag={
          <Tag size='s' color='success'>
            Completed
          </Tag>
        }
      />
    </div>
  );
}

export function SlaProgressLinear() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      <SlaLinear title='Document verification' value={40} hint='8 days left' />
      <SlaLinear title='Field visit' value={72} hint='3 days left' status='warning' />
      <SlaLinear title='Approval' value={96} hint='1 day left' status='error' />
      <SlaLinear
        title='Certificate'
        value={100}
        hint='Issued'
        status='success'
        icon={<FileCheck />}
      />
      <SlaLinear title='Site review' value={50} hint='5 days left' status='info' />
      <SlaLinear title='Dispatch' value={0} hint='Not started' status='disabled' />
    </div>
  );
}

export function SlaProgressAction() {
  return (
    <SlaLinear
      className='max-w-md'
      title='Approval'
      value={96}
      hint='1 day left'
      status='error'
      shape='rounded'
      action={
        <Link href='#escalate' size='s'>
          Escalate
        </Link>
      }
    />
  );
}

export function SlaProgressBadges() {
  return (
    <div className='flex flex-wrap gap-3'>
      {BADGES.map(badge => (
        <SlaBadge key={badge.status} label='SLA' {...badge} />
      ))}
    </div>
  );
}

export function SlaProgressPill() {
  return (
    <div className='flex flex-wrap gap-3'>
      {BADGES.map(badge => (
        <SlaBadge key={badge.status} shape='pill' label='SLA' {...badge} />
      ))}
    </div>
  );
}
