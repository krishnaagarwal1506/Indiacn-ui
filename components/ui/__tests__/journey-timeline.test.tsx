import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  JourneyTimelineDefault,
  JourneyTimelineHorizontal,
} from '@/components/examples/journey-timeline-demo';
import { JourneyTimeline, JourneyTimelineItem } from '@/components/ui/journey-timeline';

describe('JourneyTimeline', () => {
  it('is a named ordered list with one item per step', () => {
    render(<JourneyTimelineDefault />);
    const list = screen.getByRole('list', { name: 'Income certificate application' });

    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  });

  it('says each status in text and marks only the active step as current', () => {
    render(<JourneyTimelineDefault />);
    const [done, active, pending] = screen.getAllByRole('listitem');

    expect(done).toHaveTextContent('Completed');
    expect(active).toHaveTextContent('Current step');
    expect(pending).toHaveTextContent('Not started');
    expect(active).toHaveAttribute('aria-current', 'step');
    expect(done).not.toHaveAttribute('aria-current');
    expect(pending).not.toHaveAttribute('aria-current');
  });

  it('names horizontal steps, which show no text', () => {
    render(<JourneyTimelineHorizontal />);

    expect(screen.getByText('Verification: Current step')).toBeInTheDocument();
  });

  it('accepts a translated status', () => {
    render(
      <JourneyTimeline aria-label='प्रगति'>
        <JourneyTimelineItem status='completed' label='जमा' statusLabel='पूर्ण' />
      </JourneyTimeline>,
    );

    expect(screen.getByText('जमा: पूर्ण')).toBeInTheDocument();
  });

  it('draws a check only on completed steps', () => {
    render(<JourneyTimelineDefault />);
    const [done, active] = screen.getAllByRole('listitem');

    expect(done.querySelector('svg')).toBeInTheDocument();
    expect(active.querySelector('svg')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <JourneyTimelineDefault />
        <JourneyTimelineHorizontal />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
