/** What a callback may answer. `error` is shown next to the field. */
interface IInlineActionResult {
  error?: string;
}

type TInlineAnswer = IInlineActionResult | void | Promise<IInlineActionResult | void>;

export type { IInlineActionResult, TInlineAnswer };
