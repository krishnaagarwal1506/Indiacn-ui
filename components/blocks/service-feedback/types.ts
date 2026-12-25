'use client';

interface IServiceDocument {
  name: string;
  /** Size and type, such as `28 KB, PDF`. */
  note: string;
  /** Opens the document. */
  viewHref: string;
  /** Downloads it again. */
  downloadHref: string;
}

interface IServiceFeedbackValue {
  /** 1 to 5. */
  rating: number;
  improvements: string[];
  comment: string;
}

/** What a callback may answer. `error` is shown and the step does not change. */
interface IServiceFeedbackResult {
  error?: string;
}

type TFeedbackAnswer = IServiceFeedbackResult | void | Promise<IServiceFeedbackResult | void>;

export type { IServiceDocument, IServiceFeedbackResult, IServiceFeedbackValue, TFeedbackAnswer };
