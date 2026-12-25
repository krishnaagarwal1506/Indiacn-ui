import { Menu } from 'lucide-react';
import { ComponentProps, ReactNode } from 'react';

import { DashboardNav } from '@/components/blocks/portal-shell/dashboard-nav';
import { PortalHeader } from '@/components/blocks/portal-shell/portal-header';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { Label1 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

interface IDashboardNavItem {
  label: string;
  href: string;
  icon: ReactNode;
  active?: boolean;
  /** Count or other mark after the label. Give it text a screen reader can use. */
  badge?: ReactNode;
}

interface IDashboardUser {
  name: string;
  /** Initials, or your own `Avatar`. */
  avatar: ReactNode;
  /** Role or department. */
  description?: string;
}

interface IDashboardShellProps extends ComponentProps<'div'> {
  nav: IDashboardNavItem[];
  user: IDashboardUser;
  /** Actions such as Help and Sign out, at the bottom of the sidebar. */
  navFooter?: ReactNode;
  navLabel?: string;
  header?: ReactNode;
}

/** Signed-in area: a 256px sidebar, which becomes a drawer below 1024px, and the page content. */
function DashboardShell({
  className,
  nav,
  user,
  navFooter,
  navLabel = 'Dashboard',
  header = <PortalHeader />,
  children,
  ...props
}: IDashboardShellProps) {
  const content = <DashboardNav nav={nav} user={user} navFooter={navFooter} navLabel={navLabel} />;
  const current = nav.find(({ active }) => active)?.label ?? navLabel;

  return (
    <div className={cn('flex min-h-dvh flex-col bg-neutral-50', className)} {...props}>
      {header}
      <div className='bg-neutral-0 flex items-center gap-3 border-b border-neutral-100 px-4 py-2 lg:hidden'>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant='text' iconButton aria-label={`Open ${navLabel} menu`}>
              <Menu />
            </Button>
          </DrawerTrigger>
          <DrawerContent side='left'>
            <DrawerHeader>
              <DrawerTitle>{navLabel}</DrawerTitle>
              <DrawerDescription className='sr-only'>Pages in this area</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>{content}</DrawerBody>
          </DrawerContent>
        </Drawer>
        <Label1 aria-hidden className='text-neutral font-semibold'>
          {current}
        </Label1>
      </div>
      <div className='flex flex-1'>
        <aside className='bg-neutral-0 hidden w-64 shrink-0 border-r border-neutral-100 px-4 py-6 lg:block'>
          {content}
        </aside>
        <main
          id='main'
          tabIndex={-1}
          className='mobile:p-4 flex min-w-0 flex-1 flex-col gap-5 px-8 py-6 outline-none'
        >
          {children}
        </main>
      </div>
    </div>
  );
}

export type { IDashboardNavItem, IDashboardShellProps, IDashboardUser };
export { DashboardShell };
