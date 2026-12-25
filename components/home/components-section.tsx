import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Progress, ProgressBar } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tag } from '@/components/ui/tag';
import { Body1, Body2, Headline2, Label1, Label2, Label3 } from '@/components/ui/typography';
import { COMPONENT_COUNT } from '@/constants';
import { COMPONENTS } from '@/constants/home';
import { cn } from '@/lib/utils';

/* ── Component tile wrapper ─────────────────────────────────── */

/** Card wrapper for a single component preview in the homepage grid. */
const ComponentTile = ({
  title,
  tag,
  children,
}: {
  title: string;
  tag: string;
  children: React.ReactNode;
}) => (
  <div className='group bg-neutral-0 flex flex-col overflow-hidden rounded-xl border border-neutral-200 transition-all hover:-translate-y-0.5 hover:shadow-md'>
    <div className='flex flex-1 items-center justify-center bg-neutral-50 p-7'>{children}</div>
    <div className='bg-neutral-0 flex items-center justify-between border-t border-neutral-200 px-4 py-3.5'>
      <Label1 className='text-neutral font-semibold'>{title}</Label1>
      <Label3 className='font-mono text-neutral-500'>{tag}</Label3>
    </div>
  </div>
);

/* ── Individual demo tiles ──────────────────────────────────── */

/** Homepage preview tile showing button variants. */
const ButtonTile = () => (
  <div className='flex flex-wrap justify-center gap-2'>
    <Button size='s'>Primary</Button>
    <Button size='s' variant='outline'>
      Outlined
    </Button>
    <Button size='s' variant='tonal'>
      Tonal
    </Button>
  </div>
);

/** Homepage preview tile showing tag colours. */
const TagTile = () => (
  <div className='flex max-w-[220px] flex-wrap justify-center gap-2'>
    <Tag color='success' variant='tonal'>
      Verified
    </Tag>
    <Tag color='warning' variant='tonal'>
      Pending
    </Tag>
    <Tag color='error' variant='tonal'>
      Rejected
    </Tag>
    <Tag color='neutral' variant='tonal'>
      Draft
    </Tag>
    <Tag color='info' variant='tonal'>
      In review
    </Tag>
  </div>
);

/** Homepage preview tile showing a search input. */
const InputTile = () => (
  <div className='w-full max-w-[240px]'>
    <Label2 className='mb-1.5 block font-semibold text-neutral-600'>Aadhaar number</Label2>
    <div className='border-primary bg-neutral-0 shadow-focus-primary flex h-10 items-center rounded-md border-2 px-3'>
      <Label1 className='text-neutral font-mono tracking-widest'>1234 5678 ____</Label1>
    </div>
    <Label3 className='text-success-600 mt-1.5 flex items-center gap-1'>
      <Check className='size-3' /> Format valid
    </Label3>
  </div>
);

/** Homepage preview tile showing the tabs component. */
const TabsTile = () => (
  <div className='w-full max-w-[260px]'>
    <Tabs defaultValue='application' size='s'>
      <TabsList aria-label='Application'>
        <TabsTrigger value='application'>Application</TabsTrigger>
        <TabsTrigger value='status'>Status</TabsTrigger>
        <TabsTrigger value='docs'>Documents</TabsTrigger>
      </TabsList>
      <TabsContent value='application'>
        <Body2 className='pt-3 text-center text-neutral-500'>Application details</Body2>
      </TabsContent>
      <TabsContent value='status'>
        <Body2 className='pt-3 text-center text-neutral-500'>Track your status</Body2>
      </TabsContent>
      <TabsContent value='docs'>
        <Body2 className='pt-3 text-center text-neutral-500'>Upload documents</Body2>
      </TabsContent>
    </Tabs>
  </div>
);

/** Homepage preview tile showing progress bars. */
const ProgressTile = () => (
  <div className='w-full max-w-[220px]'>
    <div className='mb-2 flex justify-between'>
      <Label2 className='text-neutral-600'>Verification</Label2>
      <Label2 className='text-neutral font-semibold'>72%</Label2>
    </div>
    <Progress value={72} size='md'>
      <ProgressBar value={72} theme='primary' />
    </Progress>
    <div className='mt-3 mb-1.5 flex justify-between'>
      <Label2 className='text-neutral-600'>Documents</Label2>
      <Label2 className='text-neutral font-semibold'>45%</Label2>
    </div>
    <Progress value={45} size='md'>
      <ProgressBar value={45} theme='warning' />
    </Progress>
  </div>
);

/** Homepage preview tile showing selectable chips. */
const ChipTile = () => (
  <div className='flex max-w-[220px] flex-wrap justify-center gap-1.5'>
    {['PAN', 'Aadhaar', 'Driving Licence', 'Voter ID', 'Passport'].map(x => (
      <Chip key={x} size='s'>
        {x}
      </Chip>
    ))}
  </div>
);

/** Homepage preview tile showing a 3.4 toast: the context alert card with a status icon. */
const ToastTile = () => (
  <Alert type='toast' status='success' className='w-full max-w-[280px] min-w-0'>
    <AlertTitle>Document uploaded</AlertTitle>
    <AlertDescription>Aadhaar.pdf was added to your application.</AlertDescription>
  </Alert>
);

/** Homepage preview tile showing avatars. */
const AvatarTile = () => (
  <div className='flex'>
    {[
      { initials: 'KA', color: 'var(--color-primary)' },
      { initials: 'PR', color: 'var(--color-success)' },
      { initials: 'SM', color: 'var(--color-warning)' },
      { initials: '+4', color: 'var(--color-neutral-500)' },
    ].map((a, idx) => (
      <div
        key={idx}
        style={{ background: a.color }}
        className={cn(
          'border-neutral-0 text-neutral-0 flex size-10 items-center justify-center rounded-full border-2 dark:border-neutral-900 dark:text-neutral-900',
          idx > 0 && '-ml-2.5',
        )}
      >
        <Label3 className='font-semibold'>{a.initials}</Label3>
      </div>
    ))}
  </div>
);

/* ── Exported sections ──────────────────────────────────────── */

export const ComponentTicker = () => (
  <section
    aria-hidden='true'
    className='relative overflow-hidden border-y border-neutral-200 bg-neutral-50/50 py-5'
  >
    <div className='flex animate-[scroll_30s_linear_infinite] gap-4 whitespace-nowrap'>
      {[...COMPONENTS, ...COMPONENTS].map((name, i) => (
        <Label1
          key={`${name}-${i}`}
          className='bg-neutral-0 inline-flex items-center rounded-full border border-neutral-200 px-4 py-1.5 text-xs text-neutral-600'
        >
          {name}
        </Label1>
      ))}
    </div>
  </section>
);

export const ComponentsSection = () => (
  <section id='components' className='bg-neutral-50 py-28'>
    <div className='mx-auto max-w-6xl px-6'>
      <div className='mb-14 flex flex-wrap items-end justify-between gap-10'>
        <div className='max-w-xl'>
          <Label2 className='text-primary mb-4 block font-semibold tracking-widest uppercase'>
            The library
          </Label2>
          <Headline2 className='text-neutral mb-4 text-3xl tracking-tight sm:text-4xl'>
            {COMPONENT_COUNT} accessible components.{' '}
            <em className='font-[inherit] text-neutral-500 not-italic'>Copy, paste, ship.</em>
          </Headline2>
          <Body1 className='text-neutral-600'>
            Every component is built on Radix UI primitives, styled with Tailwind v4, and tested
            against WCAG 2.1 AA. The source lives in your repo — no black-box dependency.
          </Body1>
        </div>
        <Link
          href='/docs'
          className='text-primary inline-flex items-center gap-1.5 text-sm font-medium no-underline hover:underline'
        >
          View all components <ArrowRight className='size-3.5' />
        </Link>
      </div>

      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        <ComponentTile title='Button' tag='button.tsx'>
          {' '}
          <ButtonTile />{' '}
        </ComponentTile>
        <ComponentTile title='Tag' tag='tag.tsx'>
          {' '}
          <TagTile />{' '}
        </ComponentTile>
        <ComponentTile title='Input' tag='input.tsx'>
          {' '}
          <InputTile />{' '}
        </ComponentTile>
        <ComponentTile title='Tabs' tag='tabs.tsx'>
          {' '}
          <TabsTile />{' '}
        </ComponentTile>
        <ComponentTile title='Progress' tag='progress.tsx'>
          {' '}
          <ProgressTile />{' '}
        </ComponentTile>
        <ComponentTile title='Chip' tag='chip.tsx'>
          {' '}
          <ChipTile />{' '}
        </ComponentTile>
        <ComponentTile title='Toast alert' tag='alert.tsx'>
          {' '}
          <ToastTile />{' '}
        </ComponentTile>
        <ComponentTile title='Avatar group' tag='avatar.tsx'>
          {' '}
          <AvatarTile />{' '}
        </ComponentTile>
      </div>

      {/* Full component name strip */}
      <div className='mt-14 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-b border-neutral-200 py-5'>
        {COMPONENTS.map(c => (
          <Link
            key={c}
            href={`/docs/${c.toLowerCase().replaceAll(' ', '-')}`}
            className='hover:text-neutral text-neutral-600 no-underline transition-colors hover:underline'
          >
            <Label2>{c}</Label2>
          </Link>
        ))}
      </div>
    </div>
  </section>
);
