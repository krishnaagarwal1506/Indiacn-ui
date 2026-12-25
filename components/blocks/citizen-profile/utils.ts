import type { TActionResult } from '@/components/blocks/citizen-profile/types';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

/** Runs an action and gives back the message to show if it failed. */
async function getActionError(action: () => TActionResult | Promise<TActionResult>) {
  try {
    const result = await action();
    return result ? result.error : null;
  } catch {
    return GENERIC_ERROR;
  }
}

export { getActionError };
