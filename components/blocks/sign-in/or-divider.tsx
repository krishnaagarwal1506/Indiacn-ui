import { Divider } from '@/components/ui/divider';

/** Line with "or" between two ways to sign in. */
function OrDivider() {
  return (
    <div className='flex items-center gap-3 text-xs text-neutral-700'>
      <Divider className='w-auto flex-1' />
      or
      <Divider className='w-auto flex-1' />
    </div>
  );
}

export { OrDivider };
