import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

import type { AxeMatchers } from 'vitest-axe/matchers';

/* axe runs on jsdom, which has no layout or computed colours, so its
 * color-contrast rule cannot evaluate anything here. Contrast is covered by
 * `npm run check:contrast` on the tokens instead. */
expect.extend(axeMatchers);

/* vitest-axe still augments the old global `Vi` namespace, so teach Vitest's own
 * Assertion types about toHaveNoViolations here. */
/* The interface names below must match Vitest's own declarations to merge with
 * them, so the I-prefix naming rule cannot apply. */
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars, eslint-frontend-rules/enforce-interface-type-naming
  interface Assertion<T = any> extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, eslint-frontend-rules/enforce-interface-type-naming
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}

/* Testing Library only cleans up on its own when the runner exposes globals,
 * and we import from 'vitest' explicitly instead. */
afterEach(() => {
  cleanup();
});
