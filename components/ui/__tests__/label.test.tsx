import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { Label } from '@/components/ui/label';

describe('Label', () => {
  it('renders its text and names the control it points at', () => {
    render(
      <>
        <Label htmlFor='email'>Email address</Label>
        <input id='email' type='email' />
      </>,
    );

    expect(screen.getByText('Email address')).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toBe(document.getElementById('email'));
  });

  it('merges a custom className', () => {
    render(<Label className='custom-class'>Name</Label>);

    expect(screen.getByText('Name')).toHaveClass('custom-class');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Label htmlFor='phone'>Phone number</Label>
        <input id='phone' type='tel' />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
