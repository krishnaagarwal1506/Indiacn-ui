import { cva, type VariantProps } from 'class-variance-authority';
import { ComponentProps } from 'react';

import { cn } from '@/utils';

/*
 * UX4G list-group: border-width 0, border-color transparent, border-radius 0
 * item: padding 0.5rem 1rem, border 0 solid transparent
 * hover bg: #F4F5F5, active bg: #DFE0E2 color #fff
 * disabled: opacity 0.5 (color/bg NOT changed, just opacity)
 */

const LIST_GROUP_ITEM_VARIANTS = cva(
  'relative flex items-center px-4 py-2 text-sm text-neutral transition-colors',
  {
    variants: {
      theme: {
        default: '',
        primary: 'bg-primary-50 text-primary-900 dark:bg-primary-900/20 dark:text-primary-100',
        secondary:
          'bg-secondary-50 text-secondary-900 dark:bg-secondary-900/20 dark:text-secondary-100',
        success: 'bg-success-50 text-success-900 dark:bg-success-900/20 dark:text-success-100',
        danger: 'bg-danger-50 text-danger-900 dark:bg-danger-900/20 dark:text-danger-100',
        warning: 'bg-warning-50 text-warning-900 dark:bg-warning-900/20 dark:text-warning-100',
      },
    },
    defaultVariants: {
      theme: 'default',
    },
  },
);

interface IListGroupProps extends ComponentProps<'div'> {
  flush?: boolean;
  horizontal?: boolean;
}

/* UX4G: borderless by default (border-width: 0, border-radius: 0) */
function ListGroup({ className, flush, horizontal, ...props }: IListGroupProps) {
  return (
    <div
      role='list'
      className={cn(
        'flex flex-col',
        !flush && 'rounded-none',
        horizontal && 'flex-row',
        className,
      )}
      {...props}
    />
  );
}

interface IListGroupItemProps
  extends ComponentProps<'li'>,
    VariantProps<typeof LIST_GROUP_ITEM_VARIANTS> {
  active?: boolean;
  disabled?: boolean;
  action?: boolean;
}

function ListGroupItem({
  className,
  theme,
  active,
  disabled,
  action,
  ...props
}: IListGroupItemProps) {
  return (
    <li
      aria-current={active ? 'true' : undefined}
      aria-disabled={disabled || undefined}
      className={cn(
        LIST_GROUP_ITEM_VARIANTS({ theme, className }),
        active && 'bg-[#DFE0E2] text-white',
        disabled && 'pointer-events-none select-none opacity-50',
        action && 'cursor-pointer hover:bg-[#F4F5F5] active:bg-[#DFE0E2]',
      )}
      {...props}
    />
  );
}

interface IListGroupActionProps
  extends ComponentProps<'a'>,
    VariantProps<typeof LIST_GROUP_ITEM_VARIANTS> {
  active?: boolean;
  disabled?: boolean;
}

function ListGroupAction({ className, theme, active, disabled, ...props }: IListGroupActionProps) {
  return (
    <a
      aria-current={active ? 'page' : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      className={cn(
        LIST_GROUP_ITEM_VARIANTS({ theme, className }),
        'cursor-pointer no-underline hover:bg-[#F4F5F5] active:bg-[#DFE0E2]',
        active && 'bg-[#DFE0E2] text-white',
        disabled && 'pointer-events-none select-none opacity-50',
      )}
      {...props}
    />
  );
}

export { ListGroup, ListGroupItem, ListGroupAction, LIST_GROUP_ITEM_VARIANTS };
