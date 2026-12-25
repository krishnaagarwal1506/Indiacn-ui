const MOBILE_LENGTH = 10;

/** The ten digits of an Indian mobile number, without a pasted or autofilled +91 or 0. */
function toMobileDigits(text: string) {
  const digits = text.replace(/\D/g, '');
  const local =
    digits.length > MOBILE_LENGTH ? digits.replace(/^0*(?:91(?=\d{10})|0)?/, '') : digits;
  return local.slice(0, MOBILE_LENGTH);
}

export { toMobileDigits };
