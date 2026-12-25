import type { IPaymentFee } from '@/components/blocks/payment/types';

const ACTIONS = 'flex flex-col gap-2 [&>*]:w-full';

const PAISE = 100;

/** Sum in paise, so 0.1 + 0.2 stays 0.30. */
const totalOf = (fees: IPaymentFee[]) =>
  fees.reduce((sum, { amount }) => sum + Math.round(amount * PAISE), 0) / PAISE;

export { ACTIONS, totalOf };
