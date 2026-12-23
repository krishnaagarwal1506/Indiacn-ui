'use client';

import { MessageCircle, Phone, Plus, Share2 } from 'lucide-react';

import {
  FloatingActionMenu,
  FloatingActionMenuContent,
  FloatingActionMenuItem,
  FloatingActionMenuTrigger,
} from '@/components/ui/floating-action-menu';

const COLORS = ['primary', 'light'] as const;

function Items() {
  return (
    <FloatingActionMenuContent>
      <FloatingActionMenuItem label='New application' icon={<Plus />} />
      <FloatingActionMenuItem label='Message' icon={<MessageCircle />} />
      <FloatingActionMenuItem label='Share' icon={<Share2 />} />
      <FloatingActionMenuItem label='Call' icon={<Phone />} />
    </FloatingActionMenuContent>
  );
}

export function FloatingActionMenuDefault() {
  return (
    <div className='flex min-h-80 items-end gap-24'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} color={color}>
          <FloatingActionMenuTrigger aria-label={`Quick actions, ${color}`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}

export function FloatingActionMenuSpaced() {
  return (
    <div className='flex min-h-80 items-end gap-24'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} variant='spaced' color={color}>
          <FloatingActionMenuTrigger aria-label={`Quick actions, ${color}`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}

export function FloatingActionMenuLabelled() {
  return (
    <div className='flex min-h-80 items-end gap-40'>
      {COLORS.map(color => (
        <FloatingActionMenu key={color} variant='labelled' color={color}>
          <FloatingActionMenuTrigger aria-label={`Quick actions, ${color}`} />
          <Items />
        </FloatingActionMenu>
      ))}
    </div>
  );
}
