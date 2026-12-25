import { ComponentProps, ReactNode } from 'react';

import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { cn } from '@/lib/utils';

interface IPortalShellProps extends ComponentProps<'div'> {
  /** Replaces the default `PortalHeader`. Pass `null` for none. */
  header?: ReactNode;
  footer?: ReactNode;
  /** Classes for the `<main>` element. */
  mainClassName?: string;
}

/** A plain portal page: header, `<main>` up to 1200px wide, optional footer. */
function PortalShell({
  className,
  header = <PortalHeader />,
  footer,
  mainClassName,
  children,
  ...props
}: IPortalShellProps) {
  return (
    <div className={cn('flex min-h-dvh flex-col bg-neutral-50', className)} {...props}>
      {header}
      <main
        id='main'
        tabIndex={-1}
        className={cn(
          'mobile:px-4 mobile:py-6 mx-auto w-full max-w-[75rem] flex-1 px-6 py-8 outline-none',
          mainClassName,
        )}
      >
        {children}
      </main>
      {footer}
    </div>
  );
}

export { PortalShell };
