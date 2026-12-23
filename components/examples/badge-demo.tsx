import { Bell, Check, Mail } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const COLORS = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'danger',
  'info',
  'neutral',
] as const;

export function BadgeDefault() {
  return <Badge label='New activity' />;
}

export function BadgeDot() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      {COLORS.map(color => (
        <Badge key={color} type='dot' color={color} label={`${color} status`} />
      ))}
    </div>
  );
}

export function BadgeDigit() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      {COLORS.map(color => (
        <Badge key={color} type='digit' color={color} label={`3 ${color} updates`}>
          3
        </Badge>
      ))}
      <Badge type='digit' label='99+ updates'>
        99+
      </Badge>
    </div>
  );
}

export function BadgeIcon() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      {COLORS.map(color => (
        <Badge key={color} type='icon' color={color} label={`${color} confirmed`}>
          <Check aria-hidden />
        </Badge>
      ))}
    </div>
  );
}

export function BadgeSizes() {
  return (
    <div className='flex flex-wrap items-center gap-6'>
      {(['s', 'm', 'l'] as const).map(size => (
        <div key={size} className='flex items-center gap-4'>
          <Badge type='dot' size={size} label={`Dot, size ${size}`} />
          <Badge type='digit' size={size} label={`5 updates, size ${size}`}>
            5
          </Badge>
          <Badge type='icon' size={size} label={`Done, size ${size}`}>
            <Check aria-hidden />
          </Badge>
        </div>
      ))}
    </div>
  );
}

export function BadgeAttached() {
  return (
    <div className='flex items-center gap-8'>
      <div className='relative inline-flex'>
        <Button theme='primary' variant='outlined' size='md' iconButton aria-label='Notifications'>
          <Bell />
        </Button>
        <Badge
          type='digit'
          color='danger'
          label='5 unread notifications'
          className='absolute -top-1 -right-1'
        >
          5
        </Badge>
      </div>

      <div className='relative inline-flex'>
        <Button theme='primary' variant='outlined' size='md' iconButton aria-label='Inbox'>
          <Mail />
        </Button>
        <Badge
          type='dot'
          color='danger'
          size='l'
          label='Unread messages'
          className='absolute top-0 right-0'
        />
      </div>
    </div>
  );
}
