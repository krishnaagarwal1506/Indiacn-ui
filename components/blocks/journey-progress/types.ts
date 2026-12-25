/** Nothing when the action worked, or the message to show when it did not. */
type TActionResult = string | void;

interface IStepError {
  /** `id` of the field, or of the first radio in a group. */
  fieldId: string;
  message: string;
}

export type { IStepError, TActionResult };
