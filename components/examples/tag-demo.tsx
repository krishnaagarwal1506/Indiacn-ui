import { Box } from 'lucide-react';

import { Tag } from '@/components/ui/tag';

const COLORS = ['primary', 'success', 'warning', 'error', 'info', 'neutral'] as const;

const LABELS = {
  primary: 'Primary',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
  info: 'Info',
  neutral: 'Neutral',
} as const;

export function TagDefault() {
  return <Tag>Tag</Tag>;
}

export function TagTonal() {
  return (
    <div className='flex flex-wrap gap-2'>
      {COLORS.map(color => (
        <Tag key={color} variant='tonal' color={color}>
          {LABELS[color]}
        </Tag>
      ))}
    </div>
  );
}

export function TagFilled() {
  return (
    <div className='flex flex-wrap gap-2'>
      {COLORS.map(color => (
        <Tag key={color} variant='filled' color={color}>
          {LABELS[color]}
        </Tag>
      ))}
    </div>
  );
}

export function TagOutline() {
  return (
    <div className='flex flex-wrap gap-2'>
      {COLORS.map(color => (
        <Tag key={color} variant='outline' color={color}>
          {LABELS[color]}
        </Tag>
      ))}
    </div>
  );
}

export function TagText() {
  return (
    <div className='flex flex-wrap gap-2'>
      {COLORS.map(color => (
        <Tag key={color} variant='text' color={color}>
          {LABELS[color]}
        </Tag>
      ))}
    </div>
  );
}

export function TagSizes() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Tag>Medium</Tag>
      <Tag size='s'>Small</Tag>
    </div>
  );
}

export function TagShapes() {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Tag>Rectangular</Tag>
      <Tag shape='pill'>Pill</Tag>
      <Tag shape='pill' variant='filled' color='success'>
        Approved
      </Tag>
      <Tag shape='pill' variant='outline' color='info' size='s'>
        Small pill
      </Tag>
    </div>
  );
}

export function TagWithIcon() {
  return (
    <div className='flex flex-wrap gap-2'>
      {COLORS.map(color => (
        <Tag key={color} variant='tonal' color={color}>
          <Box aria-hidden='true' />
          {LABELS[color]}
        </Tag>
      ))}
    </div>
  );
}
