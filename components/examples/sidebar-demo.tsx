'use client';

import {
  Bell,
  CircleHelp,
  CircleUser,
  ClipboardList,
  Landmark,
  LayoutGrid,
  LogOut,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { DropdownItem } from '@/components/ui/dropdown';
import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  SidebarUser,
} from '@/components/ui/sidebar';

function Navigation() {
  return (
    <SidebarContent aria-label='Services'>
      <SidebarGroup label='Services'>
        <SidebarItem href='#' icon={<LayoutGrid />} active>
          Dashboard
        </SidebarItem>
        <SidebarSub label='Applications' icon={<ClipboardList />} defaultOpen>
          <SidebarItem href='#'>In progress</SidebarItem>
          <SidebarItem href='#'>Approved</SidebarItem>
        </SidebarSub>
        <SidebarItem
          href='#'
          icon={<Bell />}
          badge={
            <Badge type='digit' label='3 unread'>
              3
            </Badge>
          }
        >
          Notifications
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label='Account'>
        <SidebarItem href='#' icon={<CircleUser />}>
          My account
        </SidebarItem>
        <SidebarItem href='#' icon={<CircleHelp />}>
          Help and support
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  );
}

function Brand() {
  return (
    <SidebarBrand
      logo={<Landmark aria-hidden className='size-8' />}
      title='Revenue Department'
      subtitle='Citizen services'
    />
  );
}

function User() {
  return (
    <SidebarUser name='Asha Rao' description='District Officer' avatar='AR'>
      <DropdownItem>View profile</DropdownItem>
      <DropdownItem>Account settings</DropdownItem>
    </SidebarUser>
  );
}

export function SidebarDefault() {
  return (
    <Sidebar className='h-160'>
      <SidebarHeader>
        <Brand />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <User />
      </SidebarFooter>
    </Sidebar>
  );
}

export function SidebarProfile() {
  return (
    <Sidebar className='h-160'>
      <SidebarHeader>
        <User />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <Brand />
      </SidebarFooter>
    </Sidebar>
  );
}

export function SidebarCollapsed() {
  return (
    <Sidebar defaultCollapsed className='h-160'>
      <SidebarHeader>
        <Brand />
        <SidebarToggle />
      </SidebarHeader>
      <Navigation />
      <SidebarFooter>
        <SidebarGroup>
          <SidebarItem icon={<LogOut />}>Sign out</SidebarItem>
        </SidebarGroup>
        <User />
      </SidebarFooter>
    </Sidebar>
  );
}
