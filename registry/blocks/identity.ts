import {
  AadhaarAuthenticationColumn,
  AadhaarAuthenticationEntry,
  AadhaarAuthenticationFace,
  AadhaarAuthenticationFailure,
  AadhaarAuthenticationFull,
  AadhaarAuthenticationLocked,
  AadhaarAuthenticationOperator,
  AadhaarAuthenticationOtp,
  AadhaarAuthenticationSuccess,
} from '@/components/examples/blocks/aadhaar-authentication-demo';
import {
  AuthLockoutColumn,
  AuthLockoutEntry,
  AuthLockoutFinalAttempt,
  AuthLockoutFirstAttempt,
  AuthLockoutFull,
  AuthLockoutLocked,
  AuthLockoutSuspicious,
  AuthLockoutUnlocked,
} from '@/components/examples/blocks/auth-lockout-demo';
import {
  ForgotPasswordColumn,
  ForgotPasswordFull,
  ForgotPasswordMobile,
  ForgotPasswordNew,
  ForgotPasswordOtp,
  ForgotPasswordRecovery,
  ForgotPasswordSuccess,
} from '@/components/examples/blocks/forgot-password-demo';
import {
  OtpVerificationColumn,
  OtpVerificationEnter,
  OtpVerificationFull,
  OtpVerificationLast,
  OtpVerificationLocked,
  OtpVerificationResend,
  OtpVerificationSuccess,
  OtpVerificationWrong,
} from '@/components/examples/blocks/otp-verification-demo';
import {
  SessionTimeoutEnded,
  SessionTimeoutExpiring,
  SessionTimeoutSoon,
} from '@/components/examples/blocks/session-timeout-demo';
import {
  SignInAadhaar,
  SignInColumn,
  SignInError,
  SignInFull,
  SignInMobile,
  SignInOtp,
  SignInPassword,
  SignInSuccess,
} from '@/components/examples/blocks/sign-in-demo';
import {
  SignUpColumn,
  SignUpFull,
  SignUpMobile,
  SignUpOtp,
  SignUpPassword,
  SignUpProfile,
  SignUpSuccess,
} from '@/components/examples/blocks/sign-up-demo';

import type { IBlock } from '@/registry/blocks/types';

export const IDENTITY_BLOCKS: IBlock[] = [
  {
    name: 'sign-in',
    title: 'Sign In',
    screens: [
      { id: 'mobile', title: 'Mobile number', component: SignInMobile },
      { id: 'mobile-column', title: 'Mobile number, column', component: SignInColumn },
      { id: 'mobile-full', title: 'Mobile number, full screen', component: SignInFull },
      { id: 'otp', title: 'Enter OTP', component: SignInOtp },
      { id: 'aadhaar', title: 'Aadhaar', component: SignInAadhaar },
      { id: 'password', title: 'Username and password', component: SignInPassword },
      { id: 'success', title: 'Success', component: SignInSuccess },
      { id: 'error', title: 'Error', component: SignInError },
    ],
  },
  {
    name: 'sign-up',
    title: 'Sign Up',
    screens: [
      { id: 'mobile', title: 'Create account', component: SignUpMobile },
      { id: 'mobile-column', title: 'Create account, column', component: SignUpColumn },
      { id: 'mobile-full', title: 'Create account, full screen', component: SignUpFull },
      { id: 'otp', title: 'Verify mobile', component: SignUpOtp },
      { id: 'profile', title: 'Complete profile', component: SignUpProfile },
      { id: 'password', title: 'Set password', component: SignUpPassword },
      { id: 'success', title: 'Account created', component: SignUpSuccess },
    ],
  },
  {
    name: 'otp-verification',
    title: 'OTP Verification',
    screens: [
      { id: 'enter', title: 'Enter OTP', component: OtpVerificationEnter },
      { id: 'enter-column', title: 'Enter OTP, column', component: OtpVerificationColumn },
      { id: 'enter-full', title: 'Enter OTP, full screen', component: OtpVerificationFull },
      { id: 'resend-active', title: 'Resend active', component: OtpVerificationResend },
      { id: 'wrong-attempt', title: 'Wrong attempt', component: OtpVerificationWrong },
      { id: 'last-attempt', title: 'Last attempt', component: OtpVerificationLast },
      { id: 'locked', title: 'Locked', component: OtpVerificationLocked },
      { id: 'success', title: 'Success', component: OtpVerificationSuccess },
    ],
  },
  {
    name: 'forgot-password',
    title: 'Forgot Password',
    screens: [
      { id: 'mobile', title: 'Reset password', component: ForgotPasswordMobile },
      { id: 'mobile-column', title: 'Reset password, column', component: ForgotPasswordColumn },
      { id: 'mobile-full', title: 'Reset password, full screen', component: ForgotPasswordFull },
      { id: 'otp', title: 'Enter OTP', component: ForgotPasswordOtp },
      { id: 'new-password', title: 'Create new password', component: ForgotPasswordNew },
      { id: 'success', title: 'Success', component: ForgotPasswordSuccess },
      {
        id: 'account-recovery',
        title: 'Account recovery with Aadhaar',
        component: ForgotPasswordRecovery,
      },
    ],
  },
  {
    name: 'aadhaar-authentication',
    title: 'Aadhaar Authentication',
    screens: [
      { id: 'entry', title: 'Consent and entry', component: AadhaarAuthenticationEntry },
      {
        id: 'entry-column',
        title: 'Consent and entry, column',
        component: AadhaarAuthenticationColumn,
      },
      {
        id: 'entry-full',
        title: 'Consent and entry, full screen',
        component: AadhaarAuthenticationFull,
      },
      { id: 'otp', title: 'Enter OTP', component: AadhaarAuthenticationOtp },
      { id: 'face', title: 'Face authentication', component: AadhaarAuthenticationFace },
      { id: 'success', title: 'Success', component: AadhaarAuthenticationSuccess },
      { id: 'failure', title: 'Failure', component: AadhaarAuthenticationFailure },
      { id: 'lockout', title: 'Lockout', component: AadhaarAuthenticationLocked },
      {
        id: 'operator',
        title: 'Operator-assisted (VLE)',
        component: AadhaarAuthenticationOperator,
      },
    ],
  },
  {
    name: 'auth-lockout',
    title: 'Auth Error and Lockout',
    screens: [
      { id: 'otp-entry', title: 'OTP entry', component: AuthLockoutEntry },
      { id: 'otp-entry-column', title: 'OTP entry, column', component: AuthLockoutColumn },
      { id: 'otp-entry-full', title: 'OTP entry, full screen', component: AuthLockoutFull },
      { id: 'first-attempt', title: 'First attempt', component: AuthLockoutFirstAttempt },
      { id: 'final-attempt', title: 'Final attempt', component: AuthLockoutFinalAttempt },
      { id: 'locked', title: 'Locked', component: AuthLockoutLocked },
      { id: 'auto-unlock', title: 'Auto unlock', component: AuthLockoutUnlocked },
      { id: 'suspicious-activity', title: 'Suspicious activity', component: AuthLockoutSuspicious },
    ],
  },
  {
    name: 'session-timeout',
    title: 'Session Timeout',
    screens: [
      { id: 'expiring', title: 'Expiring', component: SessionTimeoutExpiring },
      { id: 'expiring-soon', title: 'Expiring soon', component: SessionTimeoutSoon },
      { id: 'ended', title: 'Ended', component: SessionTimeoutEnded },
    ],
  },
];
