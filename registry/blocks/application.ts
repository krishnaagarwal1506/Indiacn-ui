import * as documentUpload from '@/components/examples/blocks/document-upload-demo';
import * as eligibility from '@/components/examples/blocks/eligibility-check-demo';
import * as form from '@/components/examples/blocks/government-form-demo';
import * as journey from '@/components/examples/blocks/journey-progress-demo';
import * as draft from '@/components/examples/blocks/save-resume-demo';
import * as submission from '@/components/examples/blocks/submission-acknowledgement-demo';

import type { IBlock } from '@/registry/blocks/types';

export const APPLICATION_BLOCKS: IBlock[] = [
  {
    name: 'eligibility-check',
    title: 'Eligibility Check',
    screens: [
      { id: 'start', title: 'Start', component: eligibility.EligibilityCheckStart },
      { id: 'start-column', title: 'Start, column', component: eligibility.EligibilityCheckColumn },
      {
        id: 'start-full',
        title: 'Start, full screen',
        component: eligibility.EligibilityCheckFull,
      },
      { id: 'residency', title: 'Residency', component: eligibility.EligibilityCheckResidency },
      { id: 'income', title: 'Household income', component: eligibility.EligibilityCheckIncome },
      {
        id: 'household-head',
        title: 'Household head',
        component: eligibility.EligibilityCheckHousehold,
      },
      { id: 'aadhaar', title: 'Aadhaar', component: eligibility.EligibilityCheckAadhaar },
      {
        id: 'previous-application',
        title: 'Previous application',
        component: eligibility.EligibilityCheckPrevious,
      },
      { id: 'eligible', title: 'Eligible', component: eligibility.EligibilityCheckEligible },
      {
        id: 'not-eligible',
        title: 'Not eligible',
        component: eligibility.EligibilityCheckNotEligible,
      },
      {
        id: 'may-be-eligible',
        title: 'May be eligible',
        component: eligibility.EligibilityCheckMayBeEligible,
      },
    ],
  },
  {
    name: 'journey-progress',
    title: 'Journey Progress',
    screens: [
      { id: 'default', title: 'Default', component: journey.JourneyProgressDefault, height: 860 },
      {
        id: 'default-column',
        title: 'Default, column',
        component: journey.JourneyProgressColumn,
        height: 860,
      },
      {
        id: 'default-full',
        title: 'Default, full screen',
        component: journey.JourneyProgressFull,
        height: 860,
      },
      { id: 'error', title: 'Error', component: journey.JourneyProgressError, height: 960 },
      { id: 'resume', title: 'Resume', component: journey.JourneyProgressResume, height: 960 },
    ],
  },
  {
    name: 'government-form',
    title: 'Government Form',
    screens: [
      { id: 'default', title: 'Default', component: form.GovernmentFormDefault, height: 1000 },
      {
        id: 'default-column',
        title: 'Default, column',
        component: form.GovernmentFormColumn,
        height: 1000,
      },
      {
        id: 'default-full',
        title: 'Default, full screen',
        component: form.GovernmentFormFull,
        height: 1000,
      },
      {
        id: 'inline-error',
        title: 'Inline error',
        component: form.GovernmentFormInlineError,
        height: 1000,
      },
      {
        id: 'error-summary',
        title: 'Error summary',
        component: form.GovernmentFormErrorSummary,
        height: 1000,
      },
      {
        id: 'submission-error',
        title: 'Submission error',
        component: form.GovernmentFormSubmissionError,
        height: 1000,
      },
      { id: 'success', title: 'Success', component: form.GovernmentFormSuccess },
    ],
  },
  {
    name: 'document-upload',
    title: 'Document Upload',
    screens: [
      {
        id: 'checklist',
        title: 'Checklist',
        component: documentUpload.DocumentUploadChecklist,
        height: 1000,
      },
      {
        id: 'checklist-column',
        title: 'Checklist, column',
        component: documentUpload.DocumentUploadColumn,
        height: 1000,
      },
      {
        id: 'checklist-full',
        title: 'Checklist, full screen',
        component: documentUpload.DocumentUploadFull,
        height: 1000,
      },
      {
        id: 'uploading',
        title: 'Uploading',
        component: documentUpload.DocumentUploadUploading,
        height: 1000,
      },
      {
        id: 'warning',
        title: 'Quality warning',
        component: documentUpload.DocumentUploadWarning,
        height: 1000,
      },
      {
        id: 'complete',
        title: 'Complete',
        component: documentUpload.DocumentUploadComplete,
        height: 1000,
      },
    ],
  },
  {
    name: 'save-resume',
    title: 'Save and Resume',
    screens: [
      { id: 'draft-banner', title: 'Draft banner', component: draft.SaveResumeBanner },
      { id: 'resume', title: 'Resume', component: draft.SaveResumeResume },
      { id: 'resume-full', title: 'Resume, full screen', component: draft.SaveResumeFull },
      {
        id: 'incomplete-resume',
        title: 'Incomplete resume',
        component: draft.SaveResumeIncomplete,
      },
      { id: 'autosave', title: 'Autosave', component: draft.SaveResumeAutosave, height: 900 },
      {
        id: 'draft-expiry',
        title: 'Draft expiry',
        component: draft.SaveResumeExpiry,
        height: 900,
      },
      {
        id: 'unsaved-changes',
        title: 'Unsaved changes',
        component: draft.SaveResumeUnsaved,
        height: 900,
      },
      { id: 'discard-draft', title: 'Discard draft', component: draft.SaveResumeDiscard },
    ],
  },
  {
    name: 'submission-acknowledgement',
    title: 'Submission Acknowledgement',
    screens: [
      {
        id: 'success',
        title: 'Success',
        component: submission.SubmissionAcknowledgementSuccess,
        height: 960,
      },
      {
        id: 'success-full',
        title: 'Success, full screen',
        component: submission.SubmissionAcknowledgementFull,
        height: 960,
      },
      { id: 'queued', title: 'Queued', component: submission.SubmissionAcknowledgementQueued },
      { id: 'error', title: 'Error', component: submission.SubmissionAcknowledgementError },
    ],
  },
];
