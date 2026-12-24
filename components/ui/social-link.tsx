import { cva, type VariantProps } from 'class-variance-authority';
import { Children, ComponentProps, CSSProperties } from 'react';

import { cn } from '@/lib/utils';

/*
 * UX4G social link: a 16, 20 or 24px glyph (s, m, l), on its own or in a 32, 40
 * or 48px box that is filled, outlined or tonal (the brand colour at 10%), round
 * or with an 8px radius. Colour is the brand's, mono (neutral) or inverse for
 * dark surfaces. Opens in a new tab.
 *
 * Brand colours are fixed by each company, so they are literals here and not
 * theme tokens. Two departures keep every glyph at 3:1 or better (WCAG 1.4.11):
 * WhatsApp uses its darker brand green, because #25d366 is 2:1 on white, and the
 * black X and GitHub marks follow the neutral colour so they show in dark mode.
 * A plain link also keeps a 24px target at size s (WCAG 2.5.8).
 */
const PLATFORMS: Record<TSocialPlatform, ISocialPlatform> = {
  facebook: {
    name: 'Facebook',
    brand: '#1877f2',
    path: 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  },
  x: {
    name: 'X (Twitter)',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  instagram: {
    name: 'Instagram',
    brand: '#e4405f',
    path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z',
  },
  youtube: {
    name: 'YouTube',
    brand: '#ff0000',
    path: 'M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  linkedin: {
    name: 'LinkedIn',
    brand: '#0a66c2',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  github: {
    name: 'GitHub',
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  whatsapp: {
    name: 'WhatsApp',
    brand: '#128c7e',
    path: 'M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.945C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z',
  },
};

type TSocialPlatform =
  | 'facebook'
  | 'x'
  | 'instagram'
  | 'youtube'
  | 'linkedin'
  | 'github'
  | 'whatsapp';

interface ISocialPlatform {
  name: string;
  path: string;
  /** Brand colour. Left out for black marks, which follow the theme's neutral. */
  brand?: string;
}

const SOCIAL_LINK_VARIANTS = cva(
  'focus-visible:shadow-focus-ring inline-flex shrink-0 items-center justify-center border border-transparent transition-[color,background-color,opacity] duration-150 focus-visible:outline-hidden motion-reduce:transition-none [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        plain: 'min-h-6 min-w-6',
        filled: 'hover:opacity-90',
        outline: 'hover:bg-neutral/5',
        tonal: '',
      },
      color: { brand: '', mono: '', inverse: '' },
      size: {
        s: '[&>svg]:size-4',
        m: '[&>svg]:size-5',
        l: '[&>svg]:size-6',
      },
      shape: { circle: 'rounded-full', square: 'rounded-md' },
    },
    compoundVariants: [
      { variant: ['filled', 'outline', 'tonal'], size: 's', className: 'size-8' },
      { variant: ['filled', 'outline', 'tonal'], size: 'm', className: 'size-10' },
      { variant: ['filled', 'outline', 'tonal'], size: 'l', className: 'size-12' },

      { variant: 'plain', color: 'brand', className: 'text-(--social-brand) hover:opacity-80' },
      { variant: 'filled', color: 'brand', className: 'bg-(--social-brand) text-(--social-on)' },
      {
        variant: 'outline',
        color: 'brand',
        className: 'border-(--social-brand) text-(--social-brand)',
      },
      {
        variant: 'tonal',
        color: 'brand',
        className:
          'bg-[color-mix(in_srgb,var(--social-brand)_10%,transparent)] text-(--social-brand) hover:bg-[color-mix(in_srgb,var(--social-brand)_16%,transparent)]',
      },

      { variant: 'plain', color: 'mono', className: 'text-neutral-700 hover:text-neutral' },
      { variant: 'filled', color: 'mono', className: 'bg-inverse text-inverse-foreground' },
      { variant: 'outline', color: 'mono', className: 'border-neutral-500 text-neutral-700' },
      {
        variant: 'tonal',
        color: 'mono',
        className: 'bg-neutral/10 text-neutral-700 hover:bg-neutral/16',
      },

      {
        variant: 'plain',
        color: 'inverse',
        className: 'text-inverse-foreground/80 hover:text-inverse-foreground',
      },
      { variant: 'filled', color: 'inverse', className: 'bg-inverse-foreground text-inverse' },
      {
        variant: 'outline',
        color: 'inverse',
        className:
          'border-inverse-foreground text-inverse-foreground hover:bg-inverse-foreground/10',
      },
      {
        variant: 'tonal',
        color: 'inverse',
        className:
          'bg-inverse-foreground/10 text-inverse-foreground hover:bg-inverse-foreground/16',
      },
    ],
    defaultVariants: { variant: 'plain', color: 'mono', size: 'm', shape: 'circle' },
  },
);

interface ISocialLinkProps
  extends Omit<ComponentProps<'a'>, 'children' | 'color'>,
    VariantProps<typeof SOCIAL_LINK_VARIANTS> {
  platform: TSocialPlatform;
  /** The profile's address. */
  href: string;
  /** Accessible name. Defaults to "Visit us on {platform} (opens in a new tab)". */
  label?: string;
}

/**
 * Icon link to a social media profile (UX4G Social Links).
 *
 * - `variant`: plain, filled, outline, tonal
 * - `color`: mono, brand, or inverse for use on `bg-inverse`
 */
function SocialLink({
  className,
  platform,
  variant,
  color,
  size,
  shape,
  label,
  style,
  ...props
}: ISocialLinkProps) {
  const { name, path, brand } = PLATFORMS[platform];
  const colors = {
    '--social-brand': brand ?? 'var(--neutral)',
    '--social-on': brand ? '#ffffff' : 'var(--neutral-0)',
  } as CSSProperties;

  return (
    <a
      data-slot='social-link'
      target='_blank'
      rel='noopener noreferrer'
      aria-label={label ?? `Visit us on ${name} (opens in a new tab)`}
      className={cn(SOCIAL_LINK_VARIANTS({ variant, color, size, shape }), className)}
      style={{ ...colors, ...style }}
      {...props}
    >
      <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden focusable='false'>
        <path d={path} />
      </svg>
    </a>
  );
}

/** Lays out `SocialLink`s as a list, so screen readers say how many there are. */
function SocialLinkList({ className, children, ...props }: ComponentProps<'ul'>) {
  return (
    <ul
      data-slot='social-link-list'
      // Safari drops list semantics when the markers are removed.
      role='list'
      className={cn('flex list-none flex-wrap items-center gap-3 p-0', className)}
      {...props}
    >
      {Children.map(children, child => child && <li className='flex'>{child}</li>)}
    </ul>
  );
}

export type { ISocialLinkProps, TSocialPlatform };

export { SocialLink, SocialLinkList, SOCIAL_LINK_VARIANTS };
