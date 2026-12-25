import { type INextStep } from '@/components/blocks/submission-acknowledgement/submission-acknowledgement';

const NEXT_STEPS: INextStep[] = [
  { title: 'Document verification', description: '3 to 5 working days' },
  { title: 'Field inspection, if required', description: 'An inspector will contact you' },
  { title: 'Certificate issued', description: 'Within 30 days, the legal time limit' },
];

/** A retry that fails again. */
const stillOffline = () => 'The connection is still down. Your data is saved.';

/** Leaves once the draft is saved. */
const saveAndExit = () => window.location.assign('#services');

const DESCRIPTION =
  'Your income certificate application is now under review by the Revenue Department.';

export { NEXT_STEPS, stillOffline, saveAndExit, DESCRIPTION };
