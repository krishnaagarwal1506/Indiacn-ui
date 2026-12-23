import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  StatusPipelineDefault,
  StatusPipelineLabelPositions,
  StatusPipelineSmall,
  StatusPipelineVertical,
} from '@/components/examples/status-pipeline-demo';
import { StatusPipeline, StatusPipelineStep } from '@/components/ui/status-pipeline';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('StatusPipeline', () => {
  it('is an ordered list whose steps say their status', () => {
    render(<StatusPipelineDefault />);
    const steps = screen.getAllByRole('listitem');

    expect(screen.getByRole('list', { name: 'Application status' }).tagName).toBe('OL');
    expect(steps[0]).toHaveTextContent('Submitted: Completed');
    expect(steps[1]).toHaveTextContent('Verification: In progress');
    expect(steps[2]).toHaveTextContent('Inspection: Not started');
  });

  it('marks only the active step as current', () => {
    render(<StatusPipelineDefault />);
    const current = screen
      .getAllByRole('listitem')
      .filter(step => step.getAttribute('aria-current') === 'step');

    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent('Verification');
  });

  it('says that an error step needs attention', () => {
    render(
      <StatusPipeline aria-label='Status'>
        <StatusPipelineStep status='error' label='Payment' />
      </StatusPipeline>,
    );

    expect(screen.getByRole('listitem')).toHaveTextContent('Payment: Needs attention');
  });

  it('keeps hidden labels readable by screen readers', () => {
    render(<StatusPipelineSmall />);

    expect(screen.getByText('Inspection').parentElement).toHaveClass('sr-only');
  });

  it('turns the line green only after completed steps', () => {
    render(<StatusPipelineDefault />);
    const [done, active] = screen.getAllByRole('listitem');

    expect(done).toHaveClass('after:bg-success');
    expect(active).not.toHaveClass('after:bg-success');
  });

  it('is a tab stop only while it overflows', () => {
    let notify = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const width = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(500);
    render(<StatusPipelineDefault />);
    const scroller = screen.getByRole('list').parentElement as HTMLElement;

    act(() => notify());
    expect(scroller).toHaveAttribute('tabindex', '0');

    width.mockReturnValue(0);
    act(() => notify());
    expect(scroller).not.toHaveAttribute('tabindex');
  });

  it('has no accessibility violations in any layout', async () => {
    const { container } = render(
      <>
        <StatusPipelineDefault />
        <StatusPipelineLabelPositions />
        <StatusPipelineVertical />
      </>,
    );

    expect(await axe(container)).toHaveNoViolations();
  });
});
