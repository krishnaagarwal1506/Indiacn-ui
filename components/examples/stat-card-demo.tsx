import { CircleCheck, Clock, FileText, Inbox } from 'lucide-react';

import { StatCard, StatCardGroup } from '@/components/ui/stat-card';

export function StatCardDefault() {
  return (
    <StatCardGroup aria-label='Your applications' className='w-full'>
      <StatCard value={2} label='Active' />
      <StatCard value={1} label='Needs attention' attention />
      <StatCard value={5} label='Completed' />
      <StatCard value={8} label='Total' />
    </StatCardGroup>
  );
}

export function StatCardIcon() {
  return (
    <StatCardGroup aria-label='Applications by stage' className='w-full'>
      <StatCard value={24} label='New' icon={<Inbox />} />
      <StatCard value={61} label='In review' icon={<Clock />} />
      <StatCard value={148} label='Decided' icon={<CircleCheck />} />
    </StatCardGroup>
  );
}

export function StatCardTrend() {
  return (
    <StatCardGroup aria-label='This week' className='w-full'>
      <StatCard
        value='1,284'
        label='Applications received'
        trend={{ label: '12% more than last week', direction: 'up' }}
      />
      <StatCard
        value={7}
        label='Past the time limit'
        attention='Needs attention'
        trend={{ label: '3 more than last week', direction: 'up', tone: 'negative' }}
      />
      <StatCard
        value='6 days'
        label='Average time to decide'
        trend={{ label: '2 days less than last week', direction: 'down', tone: 'positive' }}
      />
    </StatCardGroup>
  );
}

export function StatCardLink() {
  return (
    <StatCardGroup aria-label='Go to a list' className='w-full'>
      <StatCard value={3} label='Pending tasks' icon={<Clock />} href='#pending-tasks' />
      <StatCard value={8} label='Applications' icon={<FileText />} href='#applications' />
    </StatCardGroup>
  );
}
