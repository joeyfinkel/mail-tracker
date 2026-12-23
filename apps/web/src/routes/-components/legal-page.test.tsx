import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { renderPage } from '../../test/render';
import { LegalPage } from './legal-page';

test('links both legal pages and the home page', async () => {
  await renderPage(
    <LegalPage summary="Summary" title="Privacy policy" updated="December 23, 2026">
      <p>Text</p>
    </LegalPage>,
  );

  expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeDefined();
  expect(screen.getByRole('link', { name: 'Privacy policy' }).getAttribute('href')).toBe('/privacy');
  expect(screen.getByRole('link', { name: 'Terms of use' }).getAttribute('href')).toBe('/terms');
  expect(screen.getByRole('link', { name: /Inkling/ }).getAttribute('href')).toBe('/');
});
