import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  Image,
  ImageFrame,
  ImageOverlay,
  ImageOverlayDescription,
  ImageOverlayTitle,
} from '@/components/ui/image';

describe('Image', () => {
  it('renders an img with its alt text and passes props through', () => {
    render(<Image src='/a.jpg' alt='A fort' loading='lazy' />);

    const image = screen.getByRole('img', { name: 'A fort' });
    expect(image).toHaveAttribute('src', '/a.jpg');
    expect(image).toHaveAttribute('loading', 'lazy');
  });

  it('is hidden from assistive technology when alt is empty', () => {
    render(<Image src='/a.jpg' alt='' />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('applies the shape and ratio, and lets className win', () => {
    render(<Image src='/a.jpg' alt='A' shape='rounded' ratio='4:3' className='rounded-none' />);

    const image = screen.getByRole('img');
    expect(image).toHaveClass('aspect-4/3', 'rounded-none');
    expect(image).not.toHaveClass('rounded-lg');
  });

  it('puts the overlay in the caption of a clipped figure', () => {
    render(
      <ImageFrame shape='rounded' ratio='1:1'>
        <Image src='/a.jpg' alt='A fort' />
        <ImageOverlay icon={<svg data-testid='icon' aria-hidden />}>
          <ImageOverlayTitle>Forts</ImageOverlayTitle>
          <ImageOverlayDescription>Book entry</ImageOverlayDescription>
        </ImageOverlay>
      </ImageFrame>,
    );

    const figure = screen.getByRole('figure');
    expect(figure).toHaveClass('overflow-hidden', 'rounded-lg', 'aspect-square');
    expect(screen.getByText('Forts').closest('figcaption')).toContainElement(
      screen.getByTestId('icon'),
    );
  });

  it.each([
    ['top', 'top-0'],
    ['bottom', 'bottom-0'],
    ['full', 'inset-y-0'],
  ] as const)('places the overlay at %s', (position, className) => {
    render(<ImageOverlay position={position}>Text</ImageOverlay>);

    expect(screen.getByText('Text').closest('figcaption')).toHaveClass(className);
  });

  it('uses 12px description text at size s', () => {
    render(<ImageOverlayDescription size='s'>Small</ImageOverlayDescription>);

    expect(screen.getByText('Small')).toHaveClass('text-[0.75rem]');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <ImageFrame>
        <Image src='/a.jpg' alt='A fort' />
        <ImageOverlay>
          <ImageOverlayTitle>Forts</ImageOverlayTitle>
        </ImageOverlay>
      </ImageFrame>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
