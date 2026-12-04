'use client';

import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cva, type VariantProps } from 'class-variance-authority';
import { Children, ComponentProps, ReactNode, createContext, useContext, useMemo } from 'react';

import { Badge } from '@/components/ui/badge';
import { Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

/*
 * UX4G 3.4 avatar. With no size (UX4G's base) it is 40px, semibold 12px text,
 * primary-50 on primary-600. Sizes: xs 24, s 32, m 40, l 48, xl 64, 2xl 80, 3xl
 * 120px; text 11/11/12/14/16/18/24px; icons 12/14/18/20/24/32/48px. 3.4 has no
 * rule for `ux4g-avatar-neutral` (its stories render it as primary), so
 * `neutral` takes the number avatar's neutral-subtle colours. The root is
 * not clipped, so a badge can sit on its edge; the picture and fallback round
 * themselves. `status` avatars only come in s, m and l, `profile` avatars only
 * from l up, and avatars inside a group only in xs, s and m (UX4G clamps the
 * rest to the nearest allowed size).
 */
const AVATAR_VARIANTS = cva(
  'relative inline-flex shrink-0 items-center justify-center rounded-full align-middle font-semibold select-none',
  {
    variants: {
      size: {
        xs: 'size-6 text-[11px] leading-4 [--avatar-icon:0.75rem]',
        s: 'size-8 text-[11px] leading-4 [--avatar-icon:0.875rem]',
        m: 'size-10 text-xs leading-4 [--avatar-icon:1.125rem]',
        l: 'size-12 text-sm leading-5 [--avatar-icon:1.25rem]',
        xl: 'size-16 text-base leading-6 [--avatar-icon:1.5rem]',
        '2xl': 'size-20 text-lg leading-7 [--avatar-icon:2rem]',
        '3xl': 'size-30 text-2xl leading-8 [--avatar-icon:3rem]',
      },
      color: {
        primary: 'bg-primary-50 text-primary-600',
        neutral: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-100',
      },
    },
    defaultVariants: {
      size: 'm',
      color: 'primary',
    },
  },
);

type TAvatarSize = NonNullable<VariantProps<typeof AVATAR_VARIANTS>['size']>;
type TAvatarColor = NonNullable<VariantProps<typeof AVATAR_VARIANTS>['color']>;
type TAvatarVariant = 'default' | 'status' | 'profile';
type TAvatarGroupSize = Extract<TAvatarSize, 'xs' | 's' | 'm'>;

const STATUS_SIZE: Record<TAvatarSize, TAvatarSize> = {
  xs: 'm',
  s: 's',
  m: 'm',
  l: 'l',
  xl: 'm',
  '2xl': 'm',
  '3xl': 'm',
};

const PROFILE_SIZE: Record<TAvatarSize, TAvatarSize> = {
  xs: 'l',
  s: 'l',
  m: 'l',
  l: 'l',
  xl: 'xl',
  '2xl': '2xl',
  '3xl': '3xl',
};

const GROUP_SIZE: Record<TAvatarSize, TAvatarGroupSize> = {
  xs: 'xs',
  s: 's',
  m: 'm',
  l: 'm',
  xl: 'm',
  '2xl': 'm',
  '3xl': 'm',
};

/* The profile badge grows with the avatar: dot, box and digit sizes from 3.4's
 * `.ux4g-badge-profile-*`. The icon stays Badge's 11px at every size, as the
 * 3.4 stories render it. */
const PROFILE_BADGE: Partial<Record<TAvatarSize, string>> = {
  l: '[--badge-dot:0.875rem] [--badge-sz:0.875rem] [--badge-fs:0.375rem]',
  xl: '[--badge-dot:1.25rem] [--badge-sz:1.25rem] [--badge-fs:0.625rem]',
  '2xl': '[--badge-dot:1.5rem] [--badge-sz:1.5rem] [--badge-fs:0.75rem]',
  '3xl': '[--badge-dot:2rem] [--badge-sz:2rem] [--badge-fs:1rem]',
};

const STATUS_BADGE_SIZE = { s: 's', m: 'm', l: 'l' } as const;

const AVATAR_CONTEXT = createContext<{ size: TAvatarSize; variant: TAvatarVariant }>({
  size: 'm',
  variant: 'default',
});

interface IAvatarGroupContext {
  size: TAvatarGroupSize;
  inGroup: boolean;
}

const GROUP_CONTEXT = createContext<IAvatarGroupContext>({ size: 'm', inGroup: false });

const GROUP_ITEM = 'border-neutral-0 z-0 -ml-2 border-2 first:ml-0';

interface IAvatarProps
  extends Omit<ComponentProps<typeof AvatarPrimitive.Root>, 'color'>,
    VariantProps<typeof AVATAR_VARIANTS> {
  /**
   * `status` leaves room for a status dot (sizes s, m, l) and `profile` for a
   * larger profile badge (sizes l and up). Other sizes snap to the nearest one.
   */
  variant?: TAvatarVariant;
}

/**
 * Avatar container (UX4G 3.4). Wrap an AvatarImage, an AvatarFallback and,
 * optionally, an AvatarBadge.
 *
 * - `size`: xs, s, m, l, xl, 2xl, 3xl (24 to 120px); omit it for the 40px base
 * - `color`: primary, neutral
 * - `variant`: default, status, profile
 */
function Avatar({ className, size, color, variant = 'default', ...props }: IAvatarProps) {
  const { size: groupSize, inGroup } = useContext(GROUP_CONTEXT);
  const requested = size ?? (inGroup ? groupSize : 'm');
  const effectiveSize = inGroup
    ? GROUP_SIZE[requested]
    : variant === 'status'
      ? STATUS_SIZE[requested]
      : variant === 'profile'
        ? PROFILE_SIZE[requested]
        : requested;
  const contextValue = useMemo(() => ({ size: effectiveSize, variant }), [effectiveSize, variant]);

  return (
    <AVATAR_CONTEXT.Provider value={contextValue}>
      <AvatarPrimitive.Root
        className={cn(
          AVATAR_VARIANTS({ size: effectiveSize, color }),
          inGroup &&
            cn(
              GROUP_ITEM,
              'transition-[transform,z-index] duration-200 hover:z-10 hover:scale-[1.06]',
            ),
          className,
        )}
        {...props}
      />
    </AVATAR_CONTEXT.Provider>
  );
}

/** Avatar picture. Falls back automatically if the image fails to load. */
function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      className={cn('size-full rounded-[inherit] object-cover', className)}
      {...props}
    />
  );
}

/** Shown while the image loads or when there is none. Holds initials or an icon. */
function AvatarFallback({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        'flex size-full items-center justify-center rounded-[inherit] uppercase [&>svg]:size-(--avatar-icon)',
        className,
      )}
      {...props}
    />
  );
}

type TAvatarBadgeProps = Omit<ComponentProps<typeof Badge>, 'size'>;

/**
 * A Badge pinned to the bottom-right of its Avatar: a status dot on a
 * `status` avatar, or the larger profile badge on a `profile` avatar. It takes
 * every Badge prop except `size`, which follows the avatar.
 */
function AvatarBadge({ className, ...props }: TAvatarBadgeProps) {
  const { size, variant } = useContext(AVATAR_CONTEXT);
  const isProfile = variant === 'profile';
  const statusSize = size === 's' || size === 'm' || size === 'l' ? size : undefined;

  return (
    <Badge
      size={!isProfile && statusSize ? STATUS_BADGE_SIZE[statusSize] : undefined}
      className={cn(
        'absolute right-0 bottom-0 z-2',
        size === 's' && '-right-px -bottom-px',
        size === 'l' && 'right-px bottom-px',
        isProfile && PROFILE_BADGE[size],
        className,
      )}
      {...props}
    />
  );
}

type TAvatarNumberProps = Omit<ComponentProps<typeof Label2>, 'color'> & {
  size?: TAvatarSize;
};

/**
 * A neutral avatar holding a count such as "+4". It is what AvatarGroup shows
 * for avatars beyond `max`, and can be used on its own.
 */
function AvatarNumber({ className, size, ...props }: TAvatarNumberProps) {
  const { size: groupSize, inGroup } = useContext(GROUP_CONTEXT);
  const effectiveSize = size ?? (inGroup ? groupSize : 'm');

  return (
    <Label2
      className={cn(
        AVATAR_VARIANTS({
          size: inGroup ? GROUP_SIZE[effectiveSize] : effectiveSize,
          color: 'neutral',
        }),
        'pointer-events-none tracking-normal',
        inGroup && GROUP_ITEM,
        className,
      )}
      {...props}
    />
  );
}

interface IAvatarGroupProps extends Omit<ComponentProps<'div'>, 'children'> {
  children: ReactNode;
  /** xs, s or m; larger values snap to m, as in UX4G. */
  size?: TAvatarSize;
  /** Maximum avatars shown before a +N avatar appears. Shows all when omitted. */
  max?: number;
}

/** Stacks avatars with a 8px overlap. Avatars beyond `max` collapse into a +N AvatarNumber. */
function AvatarGroup({ size = 'm', max, className, children, ...props }: IAvatarGroupProps) {
  const all = Children.toArray(children);
  const visible = max === undefined ? all : all.slice(0, max);
  const overflow = all.length - visible.length;
  const groupSize = GROUP_SIZE[size];
  const groupContext = useMemo(() => ({ size: groupSize, inGroup: true }), [groupSize]);

  return (
    <GROUP_CONTEXT.Provider value={groupContext}>
      <div role='group' className={cn('inline-flex items-center', className)} {...props}>
        {visible}
        {overflow > 0 && <AvatarNumber>+{overflow}</AvatarNumber>}
      </div>
    </GROUP_CONTEXT.Provider>
  );
}

export type { TAvatarSize, TAvatarColor, TAvatarVariant };

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarNumber,
  AvatarGroup,
  AVATAR_VARIANTS,
};
