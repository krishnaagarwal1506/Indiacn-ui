import {
  ApplicationTrackerActionNeeded,
  ApplicationTrackerApproved,
  ApplicationTrackerDelayed,
  ApplicationTrackerRejected,
  ApplicationTrackerUnderReview,
  ApplicationTrackerUnderReviewFull,
} from '@/components/examples/blocks/application-tracker-demo';
import {
  GrievanceTrackerEscalation,
  GrievanceTrackerFeedback,
  GrievanceTrackerOfficer,
  GrievanceTrackerOverview,
  GrievanceTrackerOverviewFull,
  GrievanceTrackerReopen,
  GrievanceTrackerReopened,
  GrievanceTrackerTimeline,
} from '@/components/examples/blocks/grievance-tracker-demo';
import {
  InspectionSlotAutoScheduled,
  InspectionSlotConfirmation,
  InspectionSlotConfirmed,
  InspectionSlotNotification,
  InspectionSlotNotificationFull,
  InspectionSlotReschedule,
  InspectionSlotSelection,
} from '@/components/examples/blocks/inspection-slot-demo';

import type { IBlock } from '@/registry/blocks/types';

export const STATUS_BLOCKS: IBlock[] = [
  {
    name: 'application-tracker',
    title: 'Application Tracker',
    screens: [
      { id: 'under-review', title: 'Under review', component: ApplicationTrackerUnderReview },
      {
        id: 'under-review-full',
        title: 'Under review (full screen)',
        component: ApplicationTrackerUnderReviewFull,
      },
      { id: 'action-needed', title: 'Action needed', component: ApplicationTrackerActionNeeded },
      { id: 'rejection', title: 'Rejection', component: ApplicationTrackerRejected },
      { id: 'delay', title: 'Delay', component: ApplicationTrackerDelayed },
      { id: 'approved', title: 'Approved', component: ApplicationTrackerApproved },
    ],
  },
  {
    name: 'grievance-tracker',
    title: 'Grievance Tracker',
    screens: [
      { id: 'overview', title: 'Overview', component: GrievanceTrackerOverview },
      {
        id: 'overview-full',
        title: 'Overview (full screen)',
        component: GrievanceTrackerOverviewFull,
      },
      { id: 'timeline', title: 'Timeline', component: GrievanceTrackerTimeline },
      { id: 'officer-assigned', title: 'Officer assigned', component: GrievanceTrackerOfficer },
      { id: 'escalation-tree', title: 'Escalation tree', component: GrievanceTrackerEscalation },
      {
        id: 'resolution-feedback',
        title: 'Resolution feedback',
        component: GrievanceTrackerFeedback,
      },
      { id: 'reopen', title: 'Reopen', component: GrievanceTrackerReopen },
      { id: 'reopened', title: 'Reopened', component: GrievanceTrackerReopened },
    ],
  },
  {
    name: 'inspection-slot',
    title: 'Inspection Slot',
    screens: [
      { id: 'notification', title: 'Notification', component: InspectionSlotNotification },
      {
        id: 'notification-full',
        title: 'Notification (full screen)',
        component: InspectionSlotNotificationFull,
      },
      { id: 'slot-selection', title: 'Slot selection', component: InspectionSlotSelection },
      { id: 'confirmation', title: 'Confirmation', component: InspectionSlotConfirmation },
      { id: 'confirmed', title: 'Confirmed', component: InspectionSlotConfirmed },
      { id: 'reschedule', title: 'Reschedule', component: InspectionSlotReschedule },
      {
        id: 'auto-scheduled',
        title: 'Officer auto-scheduled',
        component: InspectionSlotAutoScheduled,
      },
    ],
  },
];
