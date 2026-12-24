'use client';

import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { ExternalLink } from 'lucide-react';
import { cloneElement, ComponentProps, isValidElement, MouseEvent, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 text link: medium weight, 14px/20px (s) or 16px/24px (m), 4px gap and
 * 16px icons. No underline at rest, underlined on hover. Colours: primary or
 * neutral at step 600, 700 on hover and 800 when pressed (300 / 200 / 100 in
 * dark, which the mirrored ramps give). Disabled text is neutral at 25%.
 *
 * Beyond 3.4: `underline='always'` for links inside a sentence, where colour
 * alone does not mark a link (WCAG 1.4.1); a new-tab notice for screen readers;
 * and a disabled link has no `href`, because `<a disabled>` still works from the
 * keyboard.
 */
const LINK_VARIANTS = cva(
  'focus-visible:shadow-focus-ring inline-flex w-fit cursor-pointer items-center gap-1 rounded-xs font-medium underline-offset-2 transition-colors duration-150 hover:underline focus-visible:outline-hidden motion-reduce:transition-none [:where(&>svg)]:size-4 [:where(&>svg)]:shrink-0',
  {
    variants: {
      color: {
        primary: 'text-primary-600 hover:text-primary-700 active:text-primary-800',
        neutral: 'text-neutral-600 hover:text-neutral-700 active:text-neutral-800',
      },
      size: {
        s: 'text-sm leading-5',
        m: 'text-base leading-6',
      },
      underline: {
        hover: 'no-underline',
        always: 'underline',
      },
      disabled: {
        true: 'text-neutral/25 hover:text-neutral/25 active:text-neutral/25 cursor-not-allowed no-underline hover:no-underline',
        false: '',
      },
    },
    defaultVariants: {
      color: 'primary',
      size: 'm',
      underline: 'hover',
      disabled: false,
    },
  },
);

interface ILinkProps
  extends Omit<ComponentProps<'a'>, 'color'>,
    Omit<VariantProps<typeof LINK_VARIANTS>, 'disabled'> {
  /** Icon before the text. */
  prefixIcon?: ReactNode;
  /** Icon after the text. Replaces the icon that `external` adds. */
  suffixIcon?: ReactNode;
  /** Open in a new tab: adds `target`, `rel`, an icon and a screen reader notice. */
  external?: boolean;
  /** Screen reader text for `external`. */
  externalLabel?: string;
  /** Take the link out of use. It stays readable, but cannot be followed. */
  disabled?: boolean;
  /** Render onto the single child, such as the Next.js `Link`. */
  asChild?: boolean;
}

/**
 * A text link (UX4G 3.4 Link).
 *
 * - `color`: primary, neutral
 * - `size`: s (14px), m (16px)
 * - `underline`: hover (default), or always for links inside running text
 */
function Link({
  className,
  color,
  size,
  underline,
  prefixIcon,
  suffixIcon,
  external = false,
  externalLabel = '(opens in a new tab)',
  disabled = false,
  asChild = false,
  href,
  onClick,
  children,
  ...props
}: ILinkProps) {
  const child =
    asChild && isValidElement<{ className?: string; onClick?: unknown }>(children)
      ? children
      : null;
  const Comp = child ? Slot : 'a';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <Comp
      data-slot='link'
      className={cn(
        LINK_VARIANTS({ color, size, underline, disabled }),
        className,
        child?.props.className,
      )}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      {...(href !== undefined && !disabled && { href })}
      // Without an href an anchor has no link role, so a disabled link states it.
      {...(disabled && { role: 'link', 'aria-disabled': true, tabIndex: -1 })}
      onClick={handleClick}
      {...props}
    >
      {prefixIcon}
      {child ? (
        <Slottable>
          {/* Slot merges these back; a disabled child must not run its own handler. */}
          {cloneElement(child, { className: undefined, ...(disabled && { onClick: undefined }) })}
        </Slottable>
      ) : (
        children
      )}
      {suffixIcon ?? (external && <ExternalLink aria-hidden />)}
      {/* Keeps the notice apart from the last word in the accessible name. */}
      {external && ' '}
      {external && (
        // eslint-disable-next-line eslint-frontend-rules/enforce-typography-components -- screen-reader-only text, never shown
        <span className='sr-only'>{externalLabel}</span>
      )}
    </Comp>
  );
}

export type { ILinkProps };

export { Link, LINK_VARIANTS };
