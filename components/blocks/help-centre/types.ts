import { ReactNode } from 'react';

interface IHelpArticle {
  id: string;
  title: string;
  body: ReactNode;
}

interface IHelpCategory {
  id: string;
  title: string;
  articles: IHelpArticle[];
}

interface IHelpChannels {
  phone?: { number: string; note: string };
  email?: { address: string; note: string };
  /** Leave out to hide live chat. */
  chat?: { available: boolean; note: string };
}

interface IChatMessage {
  id: string;
  from: 'citizen' | 'agent';
  /** Name shown above the message. */
  author: string;
  text: string;
  /** Time to show, such as `10:42 AM`. */
  time: string;
}

interface IServiceCentre {
  id: string;
  name: string;
  address: string;
  /** Distance and opening hours. */
  note?: string;
  /** Link to a map. Opens in a new tab. */
  directionsHref?: string;
}

interface IComplaint {
  subject: string;
  category: string;
  description: string;
}

/** What a callback may answer. `error` is shown to the citizen and nothing else happens. */
interface IHelpActionResult {
  error?: string;
}

interface IComplaintResult extends IHelpActionResult {
  /** Reference number shown once the complaint is in. */
  reference?: string;
}

type TAnswer<TResult> = TResult | void | Promise<TResult | void>;

interface IScreenProps {
  /** Move focus to the heading, so a screen reader hears the new screen. */
  focusOnMount?: boolean;
}

export type {
  IChatMessage,
  IComplaint,
  IComplaintResult,
  IHelpActionResult,
  IHelpArticle,
  IHelpCategory,
  IHelpChannels,
  IScreenProps,
  IServiceCentre,
  TAnswer,
};
