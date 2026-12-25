'use client';

import { DECLARATION } from '@/components/blocks/declaration/data';
import { Declaration } from '@/components/blocks/declaration/declaration';

/** Read, agree to and sign a declaration. Replace the sample data and handlers with your own. */
export default function Page() {
  return <Declaration {...DECLARATION} />;
}
