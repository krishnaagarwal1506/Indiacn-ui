'use client';

import { BellRing, UserX } from 'lucide-react';

import { SectionTitle } from '@/components/blocks/portal-shell/titles';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { Body2 } from '@/components/ui/typography';

import type { IToken } from '@/components/blocks/service-centre-dashboard/types';

interface ICounterPanelProps {
  /** Name of the counter, such as `Counter 3`. */
  counter: string;
  current: IToken | undefined;
  /** Slip that is called next. */
  next: IToken | undefined;
  onFinish: (result: 'done' | 'no-show', callNext: boolean) => void;
}

/** The slip at the counter, and the button that calls the next one. */
function CounterPanel({ counter, current, next, onFinish }: ICounterPanelProps) {
  const handleNext = () => onFinish('done', true);
  const handleAbsent = () => onFinish('no-show', true);
  const handleClose = () => onFinish('done', false);

  return (
    <Card className='min-w-0 gap-4 p-5'>
      <SectionTitle>{counter}</SectionTitle>
      <div role='status' className='bg-primary-50 flex flex-col gap-1 rounded-md p-5 text-center'>
        {current ? (
          <>
            <Body2 className='m-0 text-neutral-700'>Now serving</Body2>
            <div className='text-primary-800 text-5xl font-semibold tabular-nums'>{current.id}</div>
            <Body2 className='text-neutral m-0'>{current.service}</Body2>
            {current.priority && (
              <Tag color='info' className='mx-auto mt-1'>
                Priority
              </Tag>
            )}
          </>
        ) : (
          <Body2 className='text-neutral m-0 py-6'>Nobody is at the counter.</Body2>
        )}
      </div>
      <div className='flex flex-col gap-2'>
        <Button
          size='l'
          prefixIcon={<BellRing aria-hidden />}
          disabled={!next}
          onClick={handleNext}
        >
          {next ? `Call ${next.id}` : 'Nobody is waiting'}
        </Button>
        <div className='flex flex-wrap gap-2 [&>*]:min-h-11 [&>*]:flex-1'>
          <Button
            variant='outline'
            prefixIcon={<UserX aria-hidden />}
            disabled={!current}
            onClick={handleAbsent}
          >
            Did not come
          </Button>
          <Button variant='outline' disabled={!current} onClick={handleClose}>
            Finish without calling
          </Button>
        </div>
      </div>
    </Card>
  );
}

export { CounterPanel };
