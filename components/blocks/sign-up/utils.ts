/*
 * UX4G 3.4 Sign Up: mobile number, OTP, profile, password and the created account.
 *
 * Departures from 3.4: the profile shows the number that was just verified, where 3.4 asks for
 * it again; the password rules are listed while it is chosen, as 3.4 does for a reset.
 */

const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: /^.{8,}$/ },
  { id: 'upper', label: 'One capital letter', test: /[A-Z]/ },
  { id: 'number', label: 'One number', test: /\d/ },
  { id: 'special', label: 'One special character, such as @ or #', test: /[^A-Za-z0-9\s]/ },
];

export { PASSWORD_RULES };
