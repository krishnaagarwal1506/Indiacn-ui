import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { MinistryMedia } from '@/components/blocks/ministry-media/ministry-media';
import { MinistryMediaDefault } from '@/components/examples/blocks/ministry-media-demo';

const PHOTOS = [
  { id: 'a', title: 'Workshop', alt: 'People in a hall', date: '9 June 2026' },
  { id: 'b', title: 'Opening', alt: 'A new office', date: '2 June 2026', src: '/b.jpg' },
];

describe('MinistryMedia', () => {
  it('opens a photo, moves with the arrow keys and returns focus to the last one', async () => {
    render(<MinistryMedia photos={PHOTOS} />);
    fireEvent.click(screen.getByRole('button', { name: /Workshop/ }));
    const dialog = screen.getByRole('dialog', { name: 'Workshop' });
    expect(screen.getByRole('img', { name: 'People in a hall' })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog', { name: 'Opening' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'A new office' })).toHaveAttribute('src', '/b.jpg');
    expect(screen.getByRole('status')).toHaveTextContent('2 of 2');
    fireEvent.click(screen.getByRole('button', { name: 'Close photo' }));

    await waitFor(() => expect(screen.getByRole('button', { name: /Opening/ })).toHaveFocus());
  });

  it('goes round from the first photo to the last', () => {
    render(<MinistryMedia photos={PHOTOS} />);
    fireEvent.click(screen.getByRole('button', { name: /Workshop/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));

    expect(screen.getByRole('dialog', { name: 'Opening' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<MinistryMediaDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no accessibility violations in the photo viewer', async () => {
    render(<MinistryMedia photos={PHOTOS} />);
    fireEvent.click(screen.getByRole('button', { name: /Workshop/ }));

    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });
});
