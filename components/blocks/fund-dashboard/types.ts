interface ISchemeFund {
  id: string;
  name: string;
  /** Amounts in crore rupees. */
  allocated: number;
  released: number;
  used: number;
}

interface IFundMonth {
  label: string;
  /** Amounts in crore rupees. */
  released: number;
  used: number;
}

interface IPendingCertificate {
  id: string;
  /** Office that has to send it. */
  office: string;
  scheme: string;
  /** Amount in crore rupees. */
  amount: number;
  due: string;
  href: string;
  late?: boolean;
}

export type { IFundMonth, IPendingCertificate, ISchemeFund };
