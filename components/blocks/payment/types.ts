interface IPaymentFee {
  label: string;
  /** In rupees. */
  amount: number;
}

interface IPaymentMethod {
  id: string;
  label: string;
  description?: string;
  /** Short mark in words, such as "Recommended". */
  tag?: string;
}

export type { IPaymentFee, IPaymentMethod };
