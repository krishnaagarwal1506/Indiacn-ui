import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Link } from '@/components/ui/link';

describe('Link', () => {
  it('renders an anchor with its href', () => {
    render(<Link href='/services'>Services</Link>);

    expect(screen.getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/services');
  });

  it('is reached with Tab and activated with Enter', async () => {
    const onClick = vi.fn(event => event.preventDefault());
    render(
      <Link href='#a' onClick={onClick}>
        Go
      </Link>,
    );

    await userEvent.tab();
    expect(screen.getByRole('link')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('opens external links safely in a new tab and says so', () => {
    render(
      <Link external href='https://www.india.gov.in'>
        India
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'India (opens in a new tab)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelectorAll('svg')).toHaveLength(1);
  });

  it('lets suffixIcon replace the external icon', () => {
    render(
      <Link external href='#a' suffixIcon={<i data-testid='own' />}>
        India
      </Link>,
    );

    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(screen.getByRole('link').querySelector('svg')).toBeNull();
  });

  it('takes a disabled link out of use', async () => {
    const onClick = vi.fn();
    render(
      <Link disabled href='/results' onClick={onClick}>
        Results
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'Results' });
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).not.toHaveAttribute('href');
    await userEvent.click(link);
    await userEvent.tab();
    expect(onClick).not.toHaveBeenCalled();
    expect(link).not.toHaveFocus();
  });

  it('renders onto its child with asChild, merging classes and icons', () => {
    render(
      <Link asChild prefixIcon={<i data-testid='icon' />}>
        <a href='#docs' className='custom'>
          Docs
        </a>
      </Link>,
    );

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '#docs');
    expect(link).toHaveClass('custom', 'text-primary-600');
    expect(link).toContainElement(screen.getByTestId('icon'));
    expect(document.querySelectorAll('a')).toHaveLength(1);
  });

  it('blocks a disabled asChild link, including its own handler', () => {
    const onClick = vi.fn();
    render(
      <Link asChild disabled>
        <a href='#docs' onClick={onClick}>
          Docs
        </a>
      </Link>,
    );

    // fireEvent returns false when the default was prevented.
    expect(fireEvent.click(screen.getByRole('link'))).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('can stay underlined for use inside text', () => {
    render(
      <Link href='#a' underline='always'>
        rules
      </Link>,
    );

    expect(screen.getByRole('link')).toHaveClass('underline');
    expect(screen.getByRole('link')).not.toHaveClass('no-underline');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Link href='#a'>One</Link>
        <Link external href='#b' color='neutral' size='s'>
          Two
        </Link>
        <Link disabled>Three</Link>
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
