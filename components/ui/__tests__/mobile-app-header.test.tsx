import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Bell } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  MobileAppHeaderDefault,
  MobileAppHeaderInternal,
  MobileAppHeaderSurfaces,
} from '@/components/examples/mobile-app-header-demo';
import {
  MobileAppHeader,
  MobileAppHeaderAction,
  MobileAppHeaderBack,
  MobileAppHeaderMenu,
} from '@/components/ui/mobile-app-header';
import { Headline1 } from '@/components/ui/typography';

describe('MobileAppHeader', () => {
  it('is a banner with the title and description', () => {
    render(<MobileAppHeader title={<Headline1>Seva</Headline1>} description='Ministry' />);

    expect(screen.getByRole('banner')).toHaveTextContent('SevaMinistry');
    expect(screen.getByRole('heading', { level: 1, name: 'Seva' })).toBeInTheDocument();
  });

  it('names the back and menu buttons, and lets you rename them', () => {
    render(
      <>
        <MobileAppHeaderBack />
        <MobileAppHeaderMenu aria-label='मेनू खोलें' aria-expanded={false} />
      </>,
    );

    expect(screen.getByRole('button', { name: 'Back' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'मेनू खोलें' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('moves focus from the leading control to the actions, and activates them', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const onBell = vi.fn();
    render(
      <MobileAppHeader
        align='center'
        title='Documents'
        leading={<MobileAppHeaderBack onClick={onBack} />}
        actions={
          <MobileAppHeaderAction aria-label='Notifications' onClick={onBell}>
            <Bell aria-hidden />
          </MobileAppHeaderAction>
        }
      />,
    );

    await user.tab();
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard(' ');

    expect(onBack).toHaveBeenCalledOnce();
    expect(onBell).toHaveBeenCalledOnce();
  });

  it.each([
    ['home', MobileAppHeaderDefault],
    ['inner screen', MobileAppHeaderInternal],
    ['surface', MobileAppHeaderSurfaces],
  ])('has no accessibility violations in the %s examples', async (_name, Demo) => {
    const { container } = render(<Demo />);

    // The examples show several headers at once; a real screen has one banner.
    expect(
      await axe(container, {
        rules: {
          'landmark-no-duplicate-banner': { enabled: false },
          'landmark-unique': { enabled: false },
        },
      }),
    ).toHaveNoViolations();
  });
});
