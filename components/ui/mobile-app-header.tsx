import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronLeft, Menu } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G mobile app header (ux4g.gov.in; it has no 3.4 web stylesheet, so these
 * are the values of the reference on that page): 8px 14px 12px padding, 10px
 * gaps, shadow-l2, 36px controls with 8px radius and 24px icons on a 5% tint
 * (15% on brand), 16px/22px semibold title and 13px/18px description, one line
 * each. Surfaces: white, a faint diagonal pattern, or brand primary.
 *
 * Departures: UX4G draws the phone's status bar; here the header pads itself by
 * the safe-area inset instead. Controls keep their 36px look with a 44px touch
 * target. The description is neutral-600 (UX4G's neutral-500) and 85% opaque on
 * brand (UX4G's 70%), to hold 4.5:1 in both themes.
 */
const MOBILE_APP_HEADER_VARIANTS = cva(
  'group/app-header w-full pt-[env(safe-area-inset-top)] shadow-l2',
  {
    variants: {
      surface: {
        white: 'bg-neutral-0 text-neutral',
        pattern:
          'bg-neutral-0 bg-[repeating-linear-gradient(45deg,rgb(from_var(--primary)_r_g_b_/_0.03)_0px_4px,transparent_4px_12px)] text-neutral',
        brand: 'bg-primary text-primary-foreground',
      },
    },
    defaultVariants: { surface: 'white' },
  },
);

type TMobileAppHeaderSurface = NonNullable<
  VariantProps<typeof MOBILE_APP_HEADER_VARIANTS>['surface']
>;

interface IMobileAppHeaderProps extends Omit<ComponentProps<'header'>, 'title' | 'children'> {
  /** Name of the app or screen. Pass an `<h1>` when it is the page's heading. */
  title: ReactNode;
  /** One line under the title, such as the ministry. */
  description?: ReactNode;
  /** Before the title: a back or menu button, or a `MobileAppHeaderBrand`. */
  leading?: ReactNode;
  /** `MobileAppHeaderAction`s at the end. UX4G advises one or two. */
  actions?: ReactNode;
  surface?: TMobileAppHeaderSurface;
  /** Title position. `center` suits inner screens with a back button. */
  align?: 'start' | 'center';
}

/** Top bar of a mobile app or installed web app (UX4G Mobile App Header). */
function MobileAppHeader({
  className,
  title,
  description,
  leading,
  actions,
  surface = 'white',
  align = 'start',
  ...props
}: IMobileAppHeaderProps) {
  const centered = align === 'center';

  return (
    <header
      data-surface={surface}
      className={cn(MOBILE_APP_HEADER_VARIANTS({ surface }), className)}
      {...props}
    >
      <div
        className={cn(
          'items-center gap-2.5 px-3.5 pt-2 pb-3',
          centered
            ? 'grid grid-cols-[minmax(2.25rem,1fr)_minmax(0,auto)_minmax(2.25rem,1fr)]'
            : 'flex',
        )}
      >
        {(leading || centered) && <div className='flex shrink-0 items-center'>{leading}</div>}
        <div className={cn('min-w-0', centered ? 'text-center' : 'flex-1')}>
          <div className='truncate text-base leading-[1.375rem] font-semibold'>{title}</div>
          {description && (
            <div className='group-data-[surface=brand]/app-header:text-primary-foreground/85 truncate text-[0.8125rem] leading-[1.125rem] text-neutral-600'>
              {description}
            </div>
          )}
        </div>
        {(actions || centered) && (
          <div className='flex shrink-0 items-center justify-end gap-2'>{actions}</div>
        )}
      </div>
    </header>
  );
}

/** Icon button for the header. Needs an `aria-label`. */
function MobileAppHeaderAction({ className, type = 'button', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[0.5rem] transition-colors before:absolute before:-inset-1 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&>svg]:size-6',
        'bg-neutral/5 hover:bg-neutral/10 active:bg-neutral/15 focus-visible:shadow-focus-ring',
        'group-data-[surface=brand]/app-header:bg-primary-foreground/15 group-data-[surface=brand]/app-header:hover:bg-primary-foreground/20 group-data-[surface=brand]/app-header:active:bg-primary-foreground/25',
        className,
      )}
      {...props}
    />
  );
}

/** Back button for inner screens. */
function MobileAppHeaderBack({
  'aria-label': ariaLabel = 'Back',
  ...props
}: Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <MobileAppHeaderAction aria-label={ariaLabel} {...props}>
      <ChevronLeft aria-hidden className='rtl:rotate-180' />
    </MobileAppHeaderAction>
  );
}

/** Menu button. Set `aria-expanded` and `aria-controls` when it opens a drawer you own. */
function MobileAppHeaderMenu({
  'aria-label': ariaLabel = 'Open menu',
  ...props
}: Omit<ComponentProps<'button'>, 'children'>) {
  return (
    <MobileAppHeaderAction aria-label={ariaLabel} {...props}>
      <Menu aria-hidden />
    </MobileAppHeaderAction>
  );
}

interface IMobileAppHeaderBrandProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The national or state emblem, about 23 by 40px. */
  emblem?: ReactNode;
  /** The service's own logo, shown in a 36px tile. */
  logo?: ReactNode;
}

/** Emblem, rule and service logo for the home screen. */
function MobileAppHeaderBrand({ className, emblem, logo, ...props }: IMobileAppHeaderBrandProps) {
  return (
    <div className={cn('flex shrink-0 items-center gap-2', className)} {...props}>
      {emblem && <div className='flex h-10 items-center [&>*]:max-h-10'>{emblem}</div>}
      {emblem && logo && (
        <div
          aria-hidden
          className='group-data-[surface=brand]/app-header:bg-primary-foreground/25 h-9 w-px bg-neutral-200'
        />
      )}
      {logo && (
        <div className='bg-primary/8 group-data-[surface=brand]/app-header:bg-primary-foreground/20 text-primary group-data-[surface=brand]/app-header:text-primary-foreground flex size-9 items-center justify-center overflow-hidden rounded-[0.5rem] [&>svg]:size-5'>
          {logo}
        </div>
      )}
    </div>
  );
}

export type { IMobileAppHeaderBrandProps, IMobileAppHeaderProps, TMobileAppHeaderSurface };

export {
  MOBILE_APP_HEADER_VARIANTS,
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderBack,
  MobileAppHeaderBrand,
  MobileAppHeaderMenu,
};
