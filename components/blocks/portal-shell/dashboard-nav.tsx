import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label1, Label2 } from '@/components/ui/typography';
import { cn } from '@/lib/utils';

import type { IDashboardShellProps } from '@/components/blocks/portal-shell/dashboard-shell';

/*
 * The page frames every UX4G 3.4 pattern sits in: the government header, the
 * card / column / full layouts of its form patterns (`identity-access-layout`),
 * and the 256px-sidebar dashboard (`dashboard-layout-container`).
 */

const FOCUS = 'focus-visible:shadow-focus-ring focus-visible:outline-hidden';

/** The person and the links. Shared by the sidebar and the drawer. */
function DashboardNav({
  nav,
  user,
  navFooter,
  navLabel,
}: Pick<IDashboardShellProps, 'nav' | 'user' | 'navFooter' | 'navLabel'>) {
  return (
    <div className='flex h-full flex-col gap-6'>
      <div className='flex flex-col items-center gap-2 border-b border-neutral-100 pb-6 text-center'>
        <div aria-hidden>
          {typeof user.avatar === 'string' ? (
            <Avatar size='l'>
              <AvatarFallback>{user.avatar}</AvatarFallback>
            </Avatar>
          ) : (
            user.avatar
          )}
        </div>
        <div className='flex flex-col'>
          <Label1 className='text-neutral font-semibold'>{user.name}</Label1>
          {user.description && <Label2 className='text-neutral-700'>{user.description}</Label2>}
        </div>
      </div>
      <nav aria-label={navLabel}>
        <ul className='flex flex-col gap-2'>
          {nav.map(({ label, href, icon, active, badge }) => (
            <li key={label}>
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-md px-3 py-2 no-underline transition-colors [&>svg]:size-5 [&>svg]:shrink-0',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-neutral hover:bg-neutral-100',
                  FOCUS,
                )}
              >
                {icon}
                <Label1 className='min-w-0 flex-1'>{label}</Label1>
                {badge}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {navFooter && <div className='mt-auto flex flex-col gap-2 pt-6'>{navFooter}</div>}
    </div>
  );
}

export { DashboardNav };
