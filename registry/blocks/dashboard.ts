import {
  CitizenProfileDefault,
  CitizenProfileDeleteAccount,
  CitizenProfileEditing,
} from '@/components/examples/blocks/citizen-profile-demo';
import { FundDashboardDefault } from '@/components/examples/blocks/fund-dashboard-demo';
import { GrievanceDashboardDefault } from '@/components/examples/blocks/grievance-dashboard-demo';
import {
  MyApplicationsBulkSelect,
  MyApplicationsDefault,
  MyApplicationsEmpty,
} from '@/components/examples/blocks/my-applications-demo';
import {
  OfficerDashboardDefault,
  OfficerDashboardEmptyQueue,
} from '@/components/examples/blocks/officer-dashboard-demo';
import {
  PendingTasksDefault,
  PendingTasksEmpty,
} from '@/components/examples/blocks/pending-tasks-demo';
import { SchemeDashboardDefault } from '@/components/examples/blocks/scheme-dashboard-demo';
import { ServiceCentreDashboardDefault } from '@/components/examples/blocks/service-centre-dashboard-demo';

import type { IBlock } from '@/registry/blocks/types';

export const DASHBOARD_BLOCKS: IBlock[] = [
  {
    name: 'my-applications',
    title: 'My Applications',
    screens: [
      { id: 'default', title: 'Default', component: MyApplicationsDefault, height: 900 },
      { id: 'bulk-select', title: 'Bulk select', component: MyApplicationsBulkSelect, height: 900 },
      { id: 'empty', title: 'Empty', component: MyApplicationsEmpty, height: 760 },
    ],
  },
  {
    name: 'pending-tasks',
    title: 'Pending Tasks',
    screens: [
      { id: 'default', title: 'Default', component: PendingTasksDefault, height: 900 },
      { id: 'empty', title: 'Empty', component: PendingTasksEmpty, height: 640 },
    ],
  },
  {
    name: 'citizen-profile',
    title: 'Citizen Profile',
    screens: [
      { id: 'default', title: 'Default', component: CitizenProfileDefault, height: 900 },
      { id: 'editing', title: 'Editing', component: CitizenProfileEditing, height: 900 },
      {
        id: 'delete-account',
        title: 'Delete account',
        component: CitizenProfileDeleteAccount,
        height: 760,
      },
    ],
  },
  {
    name: 'officer-dashboard',
    title: 'Officer Dashboard',
    screens: [
      { id: 'default', title: 'Default', component: OfficerDashboardDefault, height: 1100 },
      {
        id: 'empty-queue',
        title: 'Empty queue',
        component: OfficerDashboardEmptyQueue,
        height: 900,
      },
    ],
  },
  {
    name: 'scheme-dashboard',
    title: 'Scheme Dashboard',
    screens: [{ id: 'default', title: 'Default', component: SchemeDashboardDefault, height: 1300 }],
  },
  {
    name: 'grievance-dashboard',
    title: 'Grievance Dashboard',
    screens: [
      { id: 'default', title: 'Default', component: GrievanceDashboardDefault, height: 1150 },
    ],
  },
  {
    name: 'service-centre-dashboard',
    title: 'Service Centre Dashboard',
    screens: [
      { id: 'default', title: 'Default', component: ServiceCentreDashboardDefault, height: 1000 },
    ],
  },
  {
    name: 'fund-dashboard',
    title: 'Fund Dashboard',
    screens: [{ id: 'default', title: 'Default', component: FundDashboardDefault, height: 1100 }],
  },
];
