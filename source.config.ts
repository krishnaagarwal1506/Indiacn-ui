import { execFileSync } from 'node:child_process';

import { defineDocs, defineConfig, frontmatterSchema } from 'fumadocs-mdx/config';
import lastModified from 'fumadocs-mdx/plugins/last-modified';
import { z } from 'zod';

const pageSchema = frontmatterSchema.extend({
  /** Title for search results, when the generated one does not match what people search for. */
  seoTitle: z.string().optional(),
  /** False for guides, which are not something to install. */
  installable: z.boolean().default(true),
});

export const docs = defineDocs({
  dir: 'content/docs',
  docs: { schema: pageSchema },
});

export const blocks = defineDocs({
  dir: 'content/blocks',
  docs: { schema: pageSchema },
});

/**
 * Whether git can date every page. In a shallow clone, pages older than the
 * clone all get the date of its first commit. Search engines stop trusting
 * dates that are wrong, so it is better to give none.
 */
function hasFullHistory() {
  try {
    const args = ['rev-parse', '--is-shallow-repository'];
    return execFileSync('git', args, { encoding: 'utf8' }).trim() === 'false';
  } catch {
    return false;
  }
}

export default defineConfig({
  // On Vercel this needs VERCEL_DEEP_CLONE=true, since it clones ten commits by default.
  plugins: hasFullHistory() ? [lastModified()] : [],
});
