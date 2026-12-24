import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  EscalationPathDefault,
  EscalationPathEscalated,
} from '@/components/examples/escalation-path-demo';
import { EscalationLevel, EscalationLevels } from '@/components/ui/escalation-path';

describe('EscalationPath', () => {
  it('lists the levels in order, each with its state in words', () => {
    render(<EscalationPathDefault />);
    const levels = within(screen.getByRole('list', { name: 'Escalation path' })).getAllByRole(
      'listitem',
    );

    expect(levels).toHaveLength(3);
    expect(levels[0]).toHaveTextContent('Level 1 · District Grievance Officer');
    expect(levels[0]).toHaveTextContent('Current level');
    expect(levels[0]).toHaveTextContent('Due: 14 Apr 2026');
    expect(levels[1]).toHaveTextContent('Upcoming');
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Escalation path');
  });

  it('marks only the current level with aria-current', () => {
    render(<EscalationPathEscalated />);
    const levels = screen.getAllByRole('listitem');

    expect(levels[0]).not.toHaveAttribute('aria-current');
    expect(levels[0]).toHaveTextContent('Not resolved in time');
    expect(levels[1]).toHaveAttribute('aria-current', 'step');
  });

  it('takes translated labels', () => {
    render(
      <EscalationLevels aria-label='स्तर'>
        <EscalationLevel
          level={1}
          officer='जिला अधिकारी'
          due='14 अप्रैल'
          dueLabel='अंतिम तिथि'
          levelLabel='स्तर'
          status='completed'
          statusLabel='पूरा'
        />
      </EscalationLevels>,
    );

    expect(screen.getByRole('listitem')).toHaveTextContent(
      'स्तर 1 · जिला अधिकारीपूराअंतिम तिथि: 14 अप्रैल',
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<EscalationPathDefault />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
