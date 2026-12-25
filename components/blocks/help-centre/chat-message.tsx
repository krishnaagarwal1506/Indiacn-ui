import { Body2, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IChatMessage } from '@/components/blocks/help-centre/types';

/** One message of the chat. */
function ChatMessage({ message: { from, author, text, time } }: { message: IChatMessage }) {
  const own = from === 'citizen';

  return (
    <li
      className={cn('flex max-w-[85%] flex-col gap-1', own ? 'items-end self-end' : 'self-start')}
    >
      <Label2 className='text-neutral-700'>
        {author}, {time}
      </Label2>
      <Body2
        className={cn(
          'w-fit rounded-lg px-3 py-2 wrap-anywhere whitespace-pre-line',
          own ? 'bg-primary text-primary-foreground' : 'bg-neutral-subtle text-neutral',
        )}
      >
        {text}
      </Body2>
    </li>
  );
}

export { ChatMessage };
