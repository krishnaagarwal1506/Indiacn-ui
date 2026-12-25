import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';

/** Sign out, for the bottom of the sidebar. Add your own handler, or wrap it in a form. */
function SignOutButton({ onClick }: { onClick?: () => void }) {
  return (
    <Button
      variant='text'
      color='neutral'
      prefixIcon={<LogOut aria-hidden />}
      onClick={onClick}
      className='min-h-11 justify-start'
    >
      Sign out
    </Button>
  );
}

export { SignOutButton };
