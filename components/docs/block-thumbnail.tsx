'use client';

import { useCallback, useState } from 'react';

const WIDTH = 1280;
const HEIGHT = 800;

/** A small, still picture of a block: its page at desktop size, scaled to the card. */
export function BlockThumbnail({ src }: { src: string }) {
  const [scale, setScale] = useState(0);
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / WIDTH));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    // The title of the card says what it is. The page itself must not take focus or clicks.
    <div
      ref={measure}
      aria-hidden
      inert
      className='pointer-events-none overflow-hidden border-b border-neutral-200 bg-neutral-100'
      style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
    >
      {scale > 0 && (
        <iframe
          src={src}
          title=''
          tabIndex={-1}
          loading='lazy'
          scrolling='no'
          className='block origin-top-left border-0'
          style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}
        />
      )}
    </div>
  );
}
