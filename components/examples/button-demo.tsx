import { ArrowRight, Download, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function ButtonDefault() {
  return <Button>Primary Action</Button>;
}

export function ButtonVariants() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button>Filled</Button>
      <Button variant='outline'>Outline</Button>
      <Button variant='tonal'>Tonal</Button>
      <Button variant='text'>Text</Button>
    </div>
  );
}

export function ButtonColors() {
  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <Button>Primary</Button>
        <Button color='danger'>Danger</Button>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <Button variant='outline'>Primary</Button>
        <Button variant='outline' color='danger'>
          Danger
        </Button>
        <Button variant='outline' color='neutral'>
          Neutral
        </Button>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <Button variant='text'>Primary</Button>
        <Button variant='text' color='danger'>
          Danger
        </Button>
        <Button variant='text' color='neutral'>
          Neutral
        </Button>
      </div>
    </div>
  );
}

export function ButtonPill() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button pill>Filled</Button>
      <Button pill variant='outline'>
        Outline
      </Button>
      <Button pill variant='tonal'>
        Tonal
      </Button>
      <Button pill variant='text'>
        Text
      </Button>
      <Button pill disabled>
        Disabled
      </Button>
    </div>
  );
}

export function ButtonSizes() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button size='xs'>Extra small</Button>
      <Button size='s'>Small</Button>
      <Button size='m'>Medium</Button>
      <Button size='l'>Large</Button>
      <Button size='xl'>Extra large</Button>
    </div>
  );
}

export function ButtonWithIcons() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button prefixIcon={<Search className='size-4' />}>Search</Button>
      <Button variant='outline' suffixIcon={<ArrowRight className='size-4' />}>
        Continue
      </Button>
    </div>
  );
}

export function ButtonIconButtons() {
  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <Button iconButton size='xs' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton size='s' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton size='m' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton size='l' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton size='xl' aria-label='Download'>
          <Download />
        </Button>
      </div>
      <div className='flex flex-wrap items-center gap-3'>
        <Button iconButton pill aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton pill variant='outline' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton pill variant='tonal' aria-label='Download'>
          <Download />
        </Button>
        <Button iconButton pill variant='text' aria-label='Download'>
          <Download />
        </Button>
      </div>
    </div>
  );
}

export function ButtonLoading() {
  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button loading>Submitting</Button>
      <Button variant='outline' loading>
        Submitting
      </Button>
      <Button variant='outline' disabled>
        Disabled
      </Button>
    </div>
  );
}
