import { render, screen, waitFor } from '@testing-library/react';
import { Check } from 'lucide-react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  AvatarNumber,
} from '@/components/ui/avatar';

const SIZES = {
  xs: 'size-6',
  s: 'size-8',
  m: 'size-10',
  l: 'size-12',
  xl: 'size-16',
  '2xl': 'size-20',
  '3xl': 'size-30',
} as const;

/* jsdom never loads images, so Radix would stay in "loading". This stand-in
 * fires `load` or `error` depending on the src, the way a browser would. */
class MockImage extends EventTarget {
  complete = false;
  naturalWidth = 0;
  #src = '';

  get src() {
    return this.#src;
  }

  set src(value: string) {
    this.#src = value;
    setTimeout(() => {
      this.complete = true;
      const ok = !value.includes('broken');
      this.naturalWidth = ok ? 40 : 0;
      this.dispatchEvent(new Event(ok ? 'load' : 'error'));
    }, 0);
  }
}

/** The avatar root that holds the given fallback text. */
function rootOf(text: string) {
  return screen.getByText(text).parentElement as HTMLElement;
}

describe('Avatar', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', MockImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is the 40px primary base by default', () => {
    render(
      <Avatar>
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>,
    );

    expect(rootOf('AS')).toHaveClass('size-10', 'text-xs', 'bg-primary-50', 'text-primary-600');
    expect(rootOf('AS')).toHaveClass('rounded-full', 'font-semibold');
  });

  it.each(Object.entries(SIZES))('renders size %s', (size, cls) => {
    render(
      <Avatar size={size as keyof typeof SIZES}>
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>,
    );

    expect(rootOf('AS')).toHaveClass(cls);
  });

  it('renders the neutral colour', () => {
    render(
      <Avatar color='neutral'>
        <AvatarFallback>NE</AvatarFallback>
      </Avatar>,
    );

    // neutral-subtle is UX4G's bg-neutral-subtle: neutral-200, #262626 in dark.
    expect(rootOf('NE')).toHaveClass('bg-neutral-subtle', 'text-neutral-700');
    expect(rootOf('NE')).not.toHaveClass('bg-primary-50');
  });

  it('snaps status avatars to s, m or l', () => {
    render(
      <>
        <Avatar variant='status' size='s'>
          <AvatarFallback>S</AvatarFallback>
        </Avatar>
        <Avatar variant='status' size='3xl'>
          <AvatarFallback>BIG</AvatarFallback>
        </Avatar>
        <Avatar variant='status' size='xs'>
          <AvatarFallback>TINY</AvatarFallback>
        </Avatar>
      </>,
    );

    expect(rootOf('S')).toHaveClass('size-8');
    expect(rootOf('BIG')).toHaveClass('size-10');
    expect(rootOf('TINY')).toHaveClass('size-10');
  });

  it('snaps profile avatars to l and up', () => {
    render(
      <>
        <Avatar variant='profile' size='xs'>
          <AvatarFallback>XS</AvatarFallback>
        </Avatar>
        <Avatar variant='profile' size='2xl'>
          <AvatarFallback>2X</AvatarFallback>
        </Avatar>
        <Avatar variant='profile'>
          <AvatarFallback>DF</AvatarFallback>
        </Avatar>
      </>,
    );

    expect(rootOf('XS')).toHaveClass('size-12');
    expect(rootOf('2X')).toHaveClass('size-20');
    expect(rootOf('DF')).toHaveClass('size-12');
  });

  it('shows the image once it loads', async () => {
    render(
      <Avatar>
        <AvatarImage src='/ok.png' alt='Aarav Sharma' />
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>,
    );

    expect(await screen.findByRole('img', { name: 'Aarav Sharma' })).toHaveAttribute(
      'src',
      '/ok.png',
    );
    expect(screen.queryByText('AS')).not.toBeInTheDocument();
  });

  it('falls back to initials when the image fails', async () => {
    const onStatus = vi.fn();

    render(
      <Avatar>
        <AvatarImage src='/broken.png' alt='Aarav Sharma' onLoadingStatusChange={onStatus} />
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>,
    );

    await waitFor(() => expect(onStatus).toHaveBeenCalledWith('error'));
    expect(screen.getByText('AS')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Aarav Sharma' })).not.toBeInTheDocument();
  });

  it('merges a consumer className last', () => {
    render(
      <Avatar size='s' className='size-9'>
        <AvatarFallback>AS</AvatarFallback>
      </Avatar>,
    );

    expect(rootOf('AS')).toHaveClass('size-9');
    expect(rootOf('AS')).not.toHaveClass('size-8');
  });
});

describe('AvatarBadge', () => {
  it('is named by its label and pinned bottom-right', () => {
    render(
      <Avatar variant='status'>
        <AvatarFallback>AS</AvatarFallback>
        <AvatarBadge type='dot' color='success' label='Online' />
      </Avatar>,
    );

    const badge = screen.getByRole('img', { name: 'Online' });

    expect(badge).toHaveClass('absolute', 'right-0', 'bottom-0', 'bg-success');
  });

  it.each([
    ['s', '[--badge-dot:0.625rem]', '-right-px'],
    ['m', '[--badge-dot:0.75rem]', 'right-0'],
    ['l', '[--badge-dot:0.75rem]', 'right-px'],
  ] as const)('sizes the status badge on a %s avatar', (size, dot, offset) => {
    render(
      <Avatar variant='status' size={size}>
        <AvatarFallback>AS</AvatarFallback>
        <AvatarBadge type='dot' label='Online' />
      </Avatar>,
    );

    expect(screen.getByRole('img', { name: 'Online' })).toHaveClass(dot, offset);
  });

  it.each([
    ['l', '[--badge-sz:0.875rem]'],
    ['xl', '[--badge-sz:1.25rem]'],
    ['2xl', '[--badge-sz:1.5rem]'],
    ['3xl', '[--badge-sz:2rem]'],
  ] as const)('sizes the profile badge on a %s avatar', (size, box) => {
    render(
      <Avatar variant='profile' size={size}>
        <AvatarFallback>AS</AvatarFallback>
        <AvatarBadge type='icon' label='Edit picture'>
          <Check aria-hidden />
        </AvatarBadge>
      </Avatar>,
    );

    const badge = screen.getByRole('img', { name: 'Edit picture' });

    expect(badge).toHaveClass(box, 'bg-primary');
    expect(badge.querySelector('svg')).toBeInTheDocument();
  });
  it('sits 1px in on an l profile avatar and flush from xl up', () => {
    render(
      <>
        <Avatar variant='profile' size='l'>
          <AvatarFallback>L</AvatarFallback>
          <AvatarBadge type='dot' label='Large' />
        </Avatar>
        <Avatar variant='profile' size='xl'>
          <AvatarFallback>XL</AvatarFallback>
          <AvatarBadge type='dot' label='Extra large' />
        </Avatar>
      </>,
    );

    expect(screen.getByRole('img', { name: 'Large' })).toHaveClass('right-px', 'bottom-px');
    expect(screen.getByRole('img', { name: 'Extra large' })).toHaveClass('right-0', 'bottom-0');
    expect(screen.getByRole('img', { name: 'Extra large' })).not.toHaveClass('right-px');
  });
});

describe('AvatarNumber', () => {
  it('is a neutral avatar holding a count', () => {
    render(<AvatarNumber size='s'>+4</AvatarNumber>);

    expect(screen.getByText('+4')).toHaveClass(
      'size-8',
      'bg-neutral-subtle',
      'text-neutral-700',
      'pointer-events-none',
    );
    // A plain span: the avatar size sets the type, with no typography wrapper.
    expect(screen.getByText('+4').tagName).toBe('SPAN');
    expect(screen.getByText('+4')).not.toHaveClass('font-medium');
  });
});

describe('AvatarGroup', () => {
  const people = ['AS', 'RK', 'PM', 'DU', 'VN'];

  it('stacks every avatar with an 8px overlap when there is no max', () => {
    render(
      <AvatarGroup size='s' aria-label='Team'>
        {people.map(p => (
          <Avatar key={p}>
            <AvatarFallback>{p}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    );

    expect(screen.getByRole('group', { name: 'Team' })).toBeInTheDocument();
    for (const p of people) {
      expect(rootOf(p)).toHaveClass('size-8', '-ml-2', 'border-2', 'border-neutral-0');
    }
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('counts the +N avatar in max, as 3.4 data-max does', () => {
    render(
      <AvatarGroup size='xs' max={3}>
        {people.map(p => (
          <Avatar key={p}>
            <AvatarFallback>{p}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    );

    // Three items: two avatars and +3.
    expect(screen.getByText('AS')).toBeInTheDocument();
    expect(screen.getByText('RK')).toBeInTheDocument();
    expect(screen.queryByText('PM')).not.toBeInTheDocument();
    expect(screen.queryByText('VN')).not.toBeInTheDocument();
    expect(screen.getByText('+3')).toHaveClass('size-6', 'bg-neutral-subtle', '-ml-2');
  });

  it('shows every avatar when there are no more than max', () => {
    render(
      <AvatarGroup max={5}>
        {people.map(p => (
          <Avatar key={p}>
            <AvatarFallback>{p}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    );

    for (const p of people) expect(screen.getByText(p)).toBeInTheDocument();
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('always shows at least one avatar', () => {
    render(
      <AvatarGroup max={1}>
        {people.map(p => (
          <Avatar key={p}>
            <AvatarFallback>{p}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>,
    );

    expect(screen.getByText('AS')).toBeInTheDocument();
    expect(screen.getByText('+4')).toBeInTheDocument();
  });

  it("gives every avatar the group's size, over its own", () => {
    render(
      <AvatarGroup size='xs'>
        <Avatar size='l'>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>RK</AvatarFallback>
        </Avatar>
        <AvatarNumber size='3xl'>+2</AvatarNumber>
      </AvatarGroup>,
    );

    expect(rootOf('AS')).toHaveClass('size-6');
    expect(rootOf('AS')).not.toHaveClass('size-12');
    expect(rootOf('RK')).toHaveClass('size-6');
    expect(screen.getByText('+2')).toHaveClass('size-6');
  });

  it('turns the hover scale transition off under prefers-reduced-motion', () => {
    render(
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
      </AvatarGroup>,
    );

    expect(rootOf('AS')).toHaveClass('hover:scale-[1.06]', 'motion-reduce:transition-none');
  });

  it('snaps larger group sizes to m', () => {
    render(
      <AvatarGroup size='3xl'>
        <Avatar size='3xl'>
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
      </AvatarGroup>,
    );

    expect(rootOf('AS')).toHaveClass('size-10');
  });
});

describe('Avatar accessibility', () => {
  beforeEach(() => {
    vi.stubGlobal('Image', MockImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Avatar>
          <AvatarImage src='/ok.png' alt='Aarav Sharma' />
          <AvatarFallback>AS</AvatarFallback>
        </Avatar>
        <Avatar variant='status'>
          <AvatarFallback>RK</AvatarFallback>
          <AvatarBadge type='dot' color='success' label='Online' />
        </Avatar>
        <Avatar variant='profile' size='xl'>
          <AvatarFallback>PM</AvatarFallback>
          <AvatarBadge type='icon' label='Edit picture'>
            <Check aria-hidden />
          </AvatarBadge>
        </Avatar>
        <AvatarGroup max={2} aria-label='Team'>
          <Avatar>
            <AvatarFallback>AS</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>RK</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>PM</AvatarFallback>
          </Avatar>
        </AvatarGroup>
      </div>,
    );

    await screen.findByRole('img', { name: 'Aarav Sharma' });
    expect(await axe(container)).toHaveNoViolations();
  });
});
