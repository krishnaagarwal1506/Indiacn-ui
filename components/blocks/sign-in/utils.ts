/*
 * UX4G 3.4 Sign In: mobile and OTP, username and password, Aadhaar, success and error.
 *
 * Departures from 3.4: its error says "Username not found". That tells an attacker which
 * accounts exist, so a refusal here never says which detail was wrong. Its three-second redirect
 * countdown is a plain button, because the app decides when to redirect.
 */

const TITLE = 'Sign in to your account';

export { TITLE };
