'use client';

import { ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react';
import { useCallback, useState } from 'react';

import { BlockFiles } from '@/components/docs/block-files';
import { cn } from '@/lib/utils';

const WIDTHS = [
  { id: 'desktop', label: 'Desktop', width: 1280, Icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: 820, Icon: Tablet },
  { id: 'mobile', label: 'Mobile', width: 390, Icon: Smartphone },
] as const;

const DEFAULT_HEIGHT = 760;
const CONTROL =
  'focus-visible:shadow-focus-ring inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2.5 text-sm text-neutral-700 hover:bg-neutral-100 focus-visible:outline-hidden';
const CONTROL_ON = 'bg-neutral-100 text-neutral font-medium';

interface IBlockPreviewFrameProps {
  name: string;
  title: string;
  screens: { id: string; title: string; height?: number }[];
}

/** The interactive part of BlockPreview: screen picker, width picker and code view. */
export function BlockPreviewFrame({ name, title, screens }: IBlockPreviewFrameProps) {
  const [screenId, setScreenId] = useState(screens[0].id);
  const [widthId, setWidthId] = useState<string>('desktop');
  const [codeShown, setCodeShown] = useState(false);
  const [available, setAvailable] = useState(0);

  const screen = screens.find(({ id }) => id === screenId) ?? screens[0];
  const { width } = WIDTHS.find(({ id }) => id === widthId) ?? WIDTHS[0];
  const height = screen.height ?? DEFAULT_HEIGHT;
  const scale = available ? Math.min(1, available / width) : 1;
  const url = `/view/${name}/${screen.id}`;

  // The docs column is narrower than a desktop, so the page is drawn at full size and scaled.
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleScreen = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => setScreenId(event.target.value),
    [],
  );
  const toggleCode = useCallback(() => setCodeShown(shown => !shown), []);

  return (
    <div className='not-prose my-6'>
      <div className='mb-2 flex flex-wrap items-center gap-2'>
        {screens.length > 1 && (
          <select
            aria-label={`${title} screen`}
            value={screen.id}
            onChange={handleScreen}
            className='bg-neutral-0 text-neutral focus-visible:shadow-focus-ring h-8 max-w-full rounded-md border border-neutral-200 px-2 text-sm focus-visible:outline-hidden'
          >
            {screens.map(({ id, title: label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        )}
        <div className='ml-auto flex items-center gap-1'>
          <div role='group' aria-label='Preview width' className='flex gap-1'>
            {WIDTHS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type='button'
                aria-label={label}
                aria-pressed={id === widthId}
                onClick={setWidthId.bind(null, id)}
                className={cn(CONTROL, id === widthId && CONTROL_ON)}
              >
                <Icon aria-hidden className='size-4' />
              </button>
            ))}
          </div>
          <button
            type='button'
            aria-pressed={codeShown}
            onClick={toggleCode}
            className={cn(CONTROL, codeShown && CONTROL_ON)}
          >
            Code
          </button>
          <a
            href={url}
            target='_blank'
            rel='noreferrer'
            aria-label={`Open ${title} in a new tab`}
            className={CONTROL}
          >
            <ExternalLink aria-hidden className='size-4' />
          </a>
        </div>
      </div>
      <div hidden={codeShown}>
        <div
          ref={measure}
          className='overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100'
          style={{ height: height * scale }}
        >
          {available > 0 && (
            <iframe
              key={url}
              src={url}
              title={`${title}: ${screen.title}`}
              loading='lazy'
              className='bg-neutral-0 block origin-top-left'
              style={{
                width,
                height,
                transform: `translateX(${(available - width * scale) / 2}px) scale(${scale})`,
              }}
            />
          )}
        </div>
      </div>
      {codeShown && <BlockFiles name={name} />}
    </div>
  );
}
