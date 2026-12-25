import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { COMPONENTS } from '@/constants/home';
import { getBreadcrumbSchema, getOgImageUrl, getSeoDescription, getSeoTitle } from '@/utils/seo';

describe('getSeoTitle', () => {
  it('says what the page is', () => {
    expect(getSeoTitle('docs', { title: 'Button' })).toBe('React Button Component');
    expect(getSeoTitle('blocks', { title: 'Sign In' })).toBe('Sign In Block for React and shadcn');
  });

  it('uses the title set on the page', () => {
    expect(getSeoTitle('docs', { title: 'Input OTP', seoTitle: 'React OTP Input' })).toBe(
      'React OTP Input',
    );
  });
});

describe('getSeoDescription', () => {
  it('adds how to install when there is room', () => {
    const description = getSeoDescription('docs', { title: 'Pie', description: 'Shares.' });
    expect(description).toMatch(/^Shares\. .*shadcn CLI\.$/);
  });

  it('leaves long descriptions and guides alone', () => {
    const long = 'a'.repeat(120);
    expect(getSeoDescription('docs', { title: 'Pie', description: long })).toBe(long);
    expect(
      getSeoDescription('docs', { title: 'Intro', description: 'Start.', installable: false }),
    ).toBe('Start.');
  });
});

it('gives section roots and nested pages a social card address', () => {
  expect(getOgImageUrl('docs', [])).toBe('/og/docs/image.png');
  expect(getOgImageUrl('docs', ['chart', 'bar'])).toBe('/og/docs/chart/bar/image.png');
});

it('numbers breadcrumbs from the homepage', () => {
  const { itemListElement } = getBreadcrumbSchema([{ name: 'Docs', path: '/docs' }]);
  expect(itemListElement).toEqual([
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://indiacn.in' },
    { '@type': 'ListItem', position: 2, name: 'Docs', item: 'https://indiacn.in/docs' },
  ]);
});

it.each(COMPONENTS)('links %s on the homepage to a page that exists', name => {
  const slug = name.toLowerCase().replaceAll(' ', '-');
  expect(existsSync(`content/docs/${slug}.mdx`)).toBe(true);
});
