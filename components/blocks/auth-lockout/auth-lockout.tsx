import {
  type IOtpVerificationProps,
  OtpVerification,
} from '@/components/blocks/otp-verification/otp-verification';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

/*
 * UX4G 3.4 Auth Error and Lockout: the OTP page with its attempt count, the last attempt, the
 * lockout, the unlock, and a check after a suspicious sign-in. The step itself is OtpStep.
 */

interface IAuthLockoutProps extends Omit<IOtpVerificationProps, 'notice' | 'initialStep'> {
  /** Explains that this check was added because of an unusual sign-in. */
  suspicious?: boolean;
  suspiciousTitle?: string;
  suspiciousDescription?: string;
}

/** OTP check that shows attempts, lockout and unlock (UX4G 3.4 Auth Error and Lockout). */
function AuthLockout({
  suspicious = false,
  suspiciousTitle = 'Suspicious activity detected',
  suspiciousDescription = 'We noticed a sign-in from a new device. Verify your identity before you continue.',
  title = 'OTP verification',
  ...props
}: IAuthLockoutProps) {
  return (
    <OtpVerification
      title={title}
      notice={
        suspicious && (
          <Alert status='warning'>
            <AlertTitle>{suspiciousTitle}</AlertTitle>
            <AlertDescription className='text-sm'>{suspiciousDescription}</AlertDescription>
          </Alert>
        )
      }
      {...props}
    />
  );
}

export type { IAuthLockoutProps };
export { AuthLockout };
