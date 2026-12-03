import { Spinner } from '@/components/ui/spinner';

export function SpinnerDefault() {
  return <Spinner />;
}

export function SpinnerVariants() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Spinner variant='full' />
      <Spinner variant='partial' />
      <Spinner variant='split' />
    </div>
  );
}

export function SpinnerColors() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Spinner color='primary' />
      <Spinner color='danger' />
      <Spinner color='neutral' />
      <div className='inline-flex rounded-lg bg-neutral-900 p-3 dark:bg-neutral-50'>
        <Spinner color='inverse' />
      </div>
    </div>
  );
}

export function SpinnerSizes() {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Spinner size='xs' />
      <Spinner size='s' />
      <Spinner size='m' />
      <Spinner size='l' />
      <Spinner size='xl' />
    </div>
  );
}
