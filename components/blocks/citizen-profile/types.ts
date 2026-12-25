/** Return an error to show it to the person. A rejected promise shows a general message. */
type TActionResult = void | { error: string };

interface IContactDetails {
  email: string;
  /** Ten digits, without the country code. */
  mobile: string;
  /** Code of one of `languages`. */
  language: string;
}

interface ILinkedAccount {
  id: string;
  name: string;
  description: string;
  linked: boolean;
  /** Link for a linked account, such as "View in DigiLocker". */
  action?: { label: string; href: string };
}

interface INotificationChannel {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export type { IContactDetails, ILinkedAccount, INotificationChannel, TActionResult };
