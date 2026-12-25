import type { IIdentityFailure } from '@/components/blocks/otp-verification/types';

const VISIBLE_MOBILE_DIGITS = 5;

const NETWORK_FAILURE: IIdentityFailure = {
  ok: false,
  message: 'We could not complete the request. Check your connection and try again.',
};

/** Hides the end of a mobile number: `+91 98765 XXXXX`. */
function maskMobile(mobile: string): string {
  return `+91 ${mobile.slice(0, VISIBLE_MOBILE_DIGITS)} XXXXX`;
}

export { NETWORK_FAILURE, maskMobile };
