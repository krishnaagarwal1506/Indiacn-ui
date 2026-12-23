import {
  Camera,
  Check,
  CircleMinus,
  Minus,
  Pencil,
  Shield,
  TriangleAlert,
  User,
  X,
} from 'lucide-react';

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  AvatarNumber,
} from '@/components/ui/avatar';

export function AvatarDefault() {
  return (
    <div className='flex items-center gap-4'>
      <Avatar>
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>
          <User aria-hidden />
        </AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src='/icon.svg' alt='Aarav Sharma' />
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AvatarSizes() {
  return (
    <div className='flex items-end gap-4'>
      <Avatar size='xs'>
        <AvatarFallback>XS</AvatarFallback>
      </Avatar>
      <Avatar size='s'>
        <AvatarFallback>S</AvatarFallback>
      </Avatar>
      <Avatar size='m'>
        <AvatarFallback>M</AvatarFallback>
      </Avatar>
      <Avatar size='l'>
        <AvatarFallback>L</AvatarFallback>
      </Avatar>
      <Avatar size='xl'>
        <AvatarFallback>XL</AvatarFallback>
      </Avatar>
      <Avatar size='2xl'>
        <AvatarFallback>2XL</AvatarFallback>
      </Avatar>
      <Avatar size='3xl'>
        <AvatarFallback>3XL</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AvatarColors() {
  return (
    <div className='flex items-center gap-4'>
      <Avatar color='primary' size='l'>
        <AvatarFallback>PR</AvatarFallback>
      </Avatar>
      <Avatar color='neutral' size='l'>
        <AvatarFallback>NE</AvatarFallback>
      </Avatar>
    </div>
  );
}

export function AvatarStatus() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <div className='flex items-center gap-4'>
        <Avatar variant='status'>
          <AvatarFallback>AS</AvatarFallback>
          <AvatarBadge type='dot' color='success' label='Online' />
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>RK</AvatarFallback>
          <AvatarBadge type='dot' color='neutral' label='Offline' />
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>PM</AvatarFallback>
          <AvatarBadge type='icon' color='warning' label='Busy'>
            <CircleMinus aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>DU</AvatarFallback>
          <AvatarBadge type='icon' color='success' label='Available'>
            <Check aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>VN</AvatarFallback>
          <AvatarBadge type='icon' color='error' label='Unavailable'>
            <X aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>KS</AvatarFallback>
          <AvatarBadge type='icon' color='warning' label='Needs attention'>
            <TriangleAlert aria-hidden />
          </AvatarBadge>
        </Avatar>
      </div>
      <div className='flex items-center gap-4'>
        {(['s', 'm', 'l'] as const).map(size => (
          <Avatar key={size} variant='status' size={size}>
            <AvatarFallback>AS</AvatarFallback>
            <AvatarBadge type='icon' color='success' label='Available'>
              <Check aria-hidden />
            </AvatarBadge>
          </Avatar>
        ))}
      </div>
    </div>
  );
}

export function AvatarProfile() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <div className='flex items-center gap-4'>
        <Avatar variant='profile'>
          <AvatarFallback>AS</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Verified'>
            <Shield aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>RK</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Edit picture'>
            <Pencil aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>PM</AvatarFallback>
          <AvatarBadge type='icon' color='primary' label='Change photo'>
            <Camera aria-hidden />
          </AvatarBadge>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>DU</AvatarFallback>
          <AvatarBadge type='icon' color='error' label='Remove picture'>
            <Minus aria-hidden />
          </AvatarBadge>
        </Avatar>
      </div>
      <div className='flex items-end gap-6'>
        {(['l', 'xl', '2xl', '3xl'] as const).map(size => (
          <Avatar key={size} variant='profile' size={size}>
            <AvatarFallback>AS</AvatarFallback>
            <AvatarBadge type='icon' color='primary' label='Edit picture'>
              <Pencil aria-hidden />
            </AvatarBadge>
          </Avatar>
        ))}
      </div>
    </div>
  );
}

export function AvatarNumberDemo() {
  return (
    <div className='flex items-center gap-4'>
      <AvatarNumber size='s'>+4</AvatarNumber>
      <AvatarNumber size='m'>+12</AvatarNumber>
      <AvatarNumber size='l'>+99</AvatarNumber>
    </div>
  );
}

export function AvatarGroupDemo() {
  return (
    <div className='flex flex-col items-start gap-6'>
      <AvatarGroup size='xs' aria-label='Reviewers'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>PM</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup size='s' aria-label='Approvers'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src='/icon.svg' alt='Dev User' />
          <AvatarFallback>DU</AvatarFallback>
        </Avatar>
      </AvatarGroup>
      <AvatarGroup size='m' max={3} aria-label='Team members'>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>PM</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>DU</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>VN</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  );
}
