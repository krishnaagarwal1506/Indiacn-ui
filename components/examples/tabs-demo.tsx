import {
  Tabs,
  TabsContent,
  TabsList,
  TabsMore,
  TabsMoreItem,
  TabsTrigger,
} from '@/components/ui/tabs';

export function TabsDefault() {
  return (
    <Tabs defaultValue='account' className='w-full max-w-md'>
      <TabsList aria-label='Account'>
        <TabsTrigger value='account'>Account</TabsTrigger>
        <TabsTrigger value='password'>Password</TabsTrigger>
        <TabsTrigger value='settings'>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value='account'>
        Make changes to your account here. Click save when you are done.
      </TabsContent>
      <TabsContent value='password'>
        Change your password here. After saving, you will be logged out.
      </TabsContent>
      <TabsContent value='settings'>
        Configure your application settings and preferences here.
      </TabsContent>
    </Tabs>
  );
}

export function TabsPill() {
  return (
    <Tabs variant='pill' defaultValue='overview' className='w-full max-w-md'>
      <TabsList aria-label='Dashboard'>
        <TabsTrigger value='overview'>Overview</TabsTrigger>
        <TabsTrigger value='analytics'>Analytics</TabsTrigger>
        <TabsTrigger value='reports'>Reports</TabsTrigger>
      </TabsList>
      <TabsContent value='overview'>
        Pill style: the active tab has a soft primary fill.
      </TabsContent>
      <TabsContent value='analytics'>Track engagement and conversions.</TabsContent>
      <TabsContent value='reports'>Generate scheduled reports.</TabsContent>
    </Tabs>
  );
}

export function TabsSizes() {
  return (
    <div className='flex w-full max-w-md flex-col gap-6'>
      {(['s', 'm', 'l'] as const).map(size => (
        <Tabs key={size} size={size} defaultValue='general'>
          <TabsList aria-label={`Settings, size ${size}`}>
            <TabsTrigger value='general'>General</TabsTrigger>
            <TabsTrigger value='security'>Security</TabsTrigger>
            <TabsTrigger value='billing'>Billing</TabsTrigger>
          </TabsList>
          <TabsContent value='general'>Size {size}</TabsContent>
          <TabsContent value='security'>Manage password and 2FA.</TabsContent>
          <TabsContent value='billing'>Update payment method and invoices.</TabsContent>
        </Tabs>
      ))}
    </div>
  );
}

export function TabsVertical() {
  return (
    <Tabs orientation='vertical' defaultValue='overview' className='w-full max-w-md'>
      <TabsList aria-label='Project'>
        <TabsTrigger value='overview'>Overview</TabsTrigger>
        <TabsTrigger value='details'>Details</TabsTrigger>
        <TabsTrigger value='settings'>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value='overview'>Summary of all content across the system.</TabsContent>
      <TabsContent value='details'>Comprehensive information about the selected item.</TabsContent>
      <TabsContent value='settings'>Manage your preferences and configuration.</TabsContent>
    </Tabs>
  );
}

export function TabsVerticalPill() {
  return (
    <Tabs variant='pill' orientation='vertical' defaultValue='overview' className='w-full max-w-md'>
      <TabsList aria-label='Project'>
        <TabsTrigger value='overview'>Overview</TabsTrigger>
        <TabsTrigger value='details'>Details</TabsTrigger>
        <TabsTrigger value='settings'>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value='overview'>Summary of all content across the system.</TabsContent>
      <TabsContent value='details'>Comprehensive information about the selected item.</TabsContent>
      <TabsContent value='settings'>Manage your preferences and configuration.</TabsContent>
    </Tabs>
  );
}

export function TabsMoreMenu() {
  return (
    <Tabs defaultValue='overview' className='w-full max-w-md'>
      <TabsList aria-label='Workspace'>
        <TabsTrigger value='overview'>Overview</TabsTrigger>
        <TabsTrigger value='details'>Details</TabsTrigger>
        <TabsMore>
          <TabsMoreItem value='analytics'>Analytics</TabsMoreItem>
          <TabsMoreItem value='reports'>Reports</TabsMoreItem>
          <TabsMoreItem value='history'>History</TabsMoreItem>
        </TabsMore>
      </TabsList>
      <TabsContent value='overview'>Summary of all content across the system.</TabsContent>
      <TabsContent value='details'>Comprehensive information about the selected item.</TabsContent>
      <TabsContent value='analytics'>Charts, KPIs and usage metrics.</TabsContent>
      <TabsContent value='reports'>Export and view generated reports.</TabsContent>
      <TabsContent value='history'>Past activity and audit log.</TabsContent>
    </Tabs>
  );
}

export function TabsDisabled() {
  return (
    <Tabs defaultValue='active' className='w-full max-w-md'>
      <TabsList aria-label='Example'>
        <TabsTrigger value='active'>Active</TabsTrigger>
        <TabsTrigger value='disabled' disabled>
          Disabled
        </TabsTrigger>
        <TabsTrigger value='another'>Another</TabsTrigger>
      </TabsList>
      <TabsContent value='active'>This tab is active and selectable.</TabsContent>
      <TabsContent value='another'>This is another active tab.</TabsContent>
    </Tabs>
  );
}
