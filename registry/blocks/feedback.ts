import {
  HelpCentreArticle,
  HelpCentreCentres,
  HelpCentreChat,
  HelpCentreChatActive,
  HelpCentreChatEnded,
  HelpCentreComplaint,
  HelpCentreContact,
  HelpCentreLanding,
  HelpCentreLandingColumn,
  HelpCentreLandingFull,
} from '@/components/examples/blocks/help-centre-demo';
import {
  InlineFeedbackAadhaar,
  InlineFeedbackCategory,
  InlineFeedbackIncome,
  InlineFeedbackIncomeColumn,
  InlineFeedbackIncomeFull,
  InlineFeedbackMobile,
  InlineFeedbackOfficerNote,
  InlineFeedbackVerification,
  InlineFeedbackVerificationFailed,
} from '@/components/examples/blocks/inline-feedback-demo';
import {
  ServiceFeedbackCompleted,
  ServiceFeedbackCompletedColumn,
  ServiceFeedbackCompletedFull,
  ServiceFeedbackRating,
  ServiceFeedbackRatingDetails,
  ServiceFeedbackSubmitted,
} from '@/components/examples/blocks/service-feedback-demo';

import type { IBlock } from '@/registry/blocks/types';

export const FEEDBACK_BLOCKS: IBlock[] = [
  {
    name: 'help-centre',
    title: 'Help Centre',
    screens: [
      { id: 'landing', title: 'Landing', component: HelpCentreLanding },
      { id: 'landing-column', title: 'Landing, column', component: HelpCentreLandingColumn },
      { id: 'landing-full', title: 'Landing, full', component: HelpCentreLandingFull },
      { id: 'article', title: 'Article', component: HelpCentreArticle },
      { id: 'contact', title: 'Contact options', component: HelpCentreContact },
      { id: 'chat', title: 'Live chat', component: HelpCentreChat },
      { id: 'chat-active', title: 'Active chat', component: HelpCentreChatActive },
      { id: 'chat-ended', title: 'Chat ended', component: HelpCentreChatEnded },
      { id: 'complaint', title: 'Complaint', component: HelpCentreComplaint, height: 860 },
      { id: 'centres', title: 'Service centres', component: HelpCentreCentres },
    ],
  },
  {
    name: 'inline-feedback',
    title: 'Inline Feedback',
    screens: [
      { id: 'income', title: 'Valid amount', component: InlineFeedbackIncome },
      { id: 'income-column', title: 'Valid amount, column', component: InlineFeedbackIncomeColumn },
      { id: 'income-full', title: 'Valid amount, full', component: InlineFeedbackIncomeFull },
      { id: 'mobile', title: 'Mobile number error', component: InlineFeedbackMobile },
      { id: 'aadhaar', title: 'Aadhaar hint', component: InlineFeedbackAadhaar },
      { id: 'category', title: 'Extra document', component: InlineFeedbackCategory, height: 860 },
      { id: 'officer-note', title: 'Officer note', component: InlineFeedbackOfficerNote },
      { id: 'verification', title: 'Document checks', component: InlineFeedbackVerification },
      {
        id: 'verification-failed',
        title: 'Failed check',
        component: InlineFeedbackVerificationFailed,
      },
    ],
  },
  {
    name: 'service-feedback',
    title: 'Service Feedback',
    screens: [
      { id: 'completed', title: 'Completed', component: ServiceFeedbackCompleted },
      {
        id: 'completed-column',
        title: 'Completed, column',
        component: ServiceFeedbackCompletedColumn,
      },
      { id: 'completed-full', title: 'Completed, full', component: ServiceFeedbackCompletedFull },
      { id: 'rating', title: 'Rating', component: ServiceFeedbackRating },
      {
        id: 'rating-details',
        title: 'Rating with details',
        component: ServiceFeedbackRatingDetails,
        height: 860,
      },
      { id: 'submitted', title: 'Submitted', component: ServiceFeedbackSubmitted },
    ],
  },
];
