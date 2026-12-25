import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { LanguageToggle } from '@/components/blocks/language-switcher/language-toggle';
import {
  LanguageSwitcherInline,
  LanguageSwitcherSelector,
  LanguageSwitcherUnavailable,
} from '@/components/examples/blocks/language-switcher-demo';

import type { ILanguage } from '@/components/blocks/language-switcher/types';

const LANGUAGES: ILanguage[] = [
  { code: 'en', label: 'English', name: 'English' },
  { code: 'hi', label: 'हिन्दी', name: 'Hindi' },
  { code: 'ta', label: 'தமிழ்', name: 'Tamil' },
  { code: 'te', label: 'తెలుగు', name: 'Telugu' },
];

describe('LanguageToggle', () => {
  it('marks the language in use and gives each name its lang', () => {
    const handleChange = vi.fn();
    render(<LanguageToggle languages={LANGUAGES} value='en' onValueChange={handleChange} />);
    const hindi = screen.getByRole('button', { name: 'हिन्दी' });

    expect(hindi).toHaveAttribute('lang', 'hi');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(hindi);
    expect(handleChange).toHaveBeenCalledWith('hi');
  });

  it('shows the hidden languages and moves focus to the first of them', async () => {
    render(<LanguageToggle languages={LANGUAGES} value='te' visible={2} onValueChange={vi.fn()} />);
    // The language in use is shown even though it is past the limit.
    expect(screen.getByRole('button', { name: 'తెలుగు' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show 1 more language' }));

    await act(() => new Promise(resolve => requestAnimationFrame(resolve)));
    expect(screen.getByRole('button', { name: 'தமிழ்' })).toHaveFocus();
  });
});

describe('language-switcher screens', () => {
  it('changes the language from the selector and announces it', () => {
    render(<LanguageSwitcherSelector />);
    const control = screen.getByRole('button', { name: 'Interface language English' });
    fireEvent.keyDown(control, { key: 'Enter' });
    const option = screen.getByRole('menuitemradio', { name: /Tamil/ });
    expect(within(option).getByText('தமிழ்')).toHaveAttribute('lang', 'ta');
    fireEvent.click(option);

    expect(screen.getByRole('status')).toHaveTextContent('Language: தமிழ்');
    // The header follows.
    expect(screen.getByRole('button', { name: 'Language: தமிழ்' })).toBeInTheDocument();
  });

  it('keeps what was typed when the form language changes', () => {
    render(<LanguageSwitcherInline />);
    fireEvent.change(screen.getByLabelText(/Applicant name/), { target: { value: 'Asha' } });
    fireEvent.click(screen.getByRole('button', { name: 'हिन्दी' }));

    expect(screen.getByLabelText(/आवेदक का नाम/)).toHaveValue('Asha');
    expect(screen.getByRole('heading', { level: 1 }).closest('[lang]')).toHaveAttribute(
      'lang',
      'hi',
    );
  });

  it('links to the languages the page can be read in', () => {
    render(<LanguageSwitcherUnavailable />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'not yet available in Tamil',
    );
    expect(screen.getByRole('link', { name: /Read in\s*हिन्दी/ })).toHaveAttribute(
      'hreflang',
      'hi',
    );
  });

  it.each([
    ['selector', LanguageSwitcherSelector],
    ['inline toggle', LanguageSwitcherInline],
    ['not available', LanguageSwitcherUnavailable],
  ])('has no accessibility violations: %s', async (_, Screen) => {
    const { container } = render(<Screen />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
