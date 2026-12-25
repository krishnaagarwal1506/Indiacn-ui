import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/constants';
import { blockSource, source } from '@/utils/source';

export const dynamic = 'force-static';

/** Index of the site for AI coding assistants. See https://llmstxt.org. */
export function GET() {
  const list = (pages: { url: string; data: { title: string; description?: string } }[]) =>
    pages
      .map(({ url, data }) => `- [${data.title}](${SITE_URL}${url}): ${data.description}`)
      .join('\n');

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

IndiaCN UI is a community project and is not affiliated with the Government of India.
It needs React and Tailwind CSS v4. Components are copied into the project with the shadcn CLI:

\`npx shadcn@latest add ${SITE_URL}/r/<name>.json\`

Every name is listed in [the registry](${SITE_URL}/r/registry.json).

## Components

${list(source.getPages())}

## Blocks

${list(blockSource.getPages())}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
