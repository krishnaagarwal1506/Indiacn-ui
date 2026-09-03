# SEO and Generative-Engine Optimisation

Date: 2026-09-03
Status: approved

## Problem

The site already carries a competent SEO baseline: a full `Metadata` export in
the root layout, four JSON-LD blocks, `sitemap.ts`, `robots.ts`, `manifest.ts`
and a branded Open Graph card. Every one of the 60 MDX pages has a `title` and
a `description`. The heading hierarchy is clean.

What it does not have is anything aimed at generative engines, and several of
the crawl signals it does emit are false.

### Gaps

1. **No machine-readable surface.** No `/llms.txt`, no `/llms-full.txt`, no raw
   markdown per page. An LLM crawler gets only rendered, JS-heavy HTML.
2. **One Open Graph image for 60 pages.** Every `/docs/*` link previews
   identically, so sharing a specific component page conveys nothing.
3. **`sitemap.ts` stamps `lastModified: new Date()`** on every entry at build
   time. Every URL therefore claims to have changed on every deploy, which
   devalues the signal rather than providing one.
4. **Docs pages report false dates.** `publishedTime` is hardcoded to
   `2025-01-01` and `modifiedTime` is the build clock.
5. **Thin structured data on docs pages.** Only `BreadcrumbList`. Nothing
   describes the component itself.
6. **JSON-LD is not escaped.** `JSON.stringify` output is injected via
   `dangerouslySetInnerHTML` with no `<` escaping. Next's own JSON-LD guide
   calls this out as an XSS vector.
7. **`robots.ts` says nothing about AI crawlers.**
8. **`/docs/typograpy` is misspelled** and live.
9. **`manifest.ts` ships only an SVG icon** — no PNG at 192 or 512.

## Approach

### 1. Shared SEO core — `utils/seo/`

Four routes need the same answer to "list every doc with its title,
description, URL and modification date". Inlining that in each route means four
copies that drift, so it is centralised.

| File                    | Responsibility                                                                                                              |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `utils/seo/docs.ts`     | Every doc as `{ slugs, url, title, description, lastModified, path }`, from `source.getPages()` joined to the date snapshot |
| `utils/seo/schema.ts`   | Typed JSON-LD `@graph` builders, plus a `jsonLd()` helper that stringifies and escapes `<` to its unicode escape            |
| `utils/seo/markdown.ts` | MDX to clean markdown, shared by all three GEO routes                                                                       |

A dependency such as `next-seo` was rejected: it is Pages-Router-shaped and
would add a package to do what App Router does natively.

### 2. Dates — a committed snapshot

`lastModified` needs a source of truth. The options and why they lose:

- `new Date()` — today's behaviour, and false.
- File mtime — on CI this is the checkout time, so it is worse.
- Live `git log` per file — accurate locally, but Vercel shallow-clones. Older
  files return empty in production and fall back to the build date, silently
  reintroducing the original bug.

So `scripts/sync-doc-dates.mjs` writes real git author dates into a committed
`constants/doc-dates.json`, keyed by the fumadocs virtual path. The build reads
only that file, making it deterministic at any clone depth and reviewable in
the diff. A `--check` mode joins the existing `check:facts` / `theme:check`
family so a stale snapshot fails CI rather than shipping.

### 3. GEO layer — three routes

- `/llms.txt` — llmstxt.org index: what the project is, how to install it, then
  every doc as `- [Title](url.md): description`.
- `/llms-full.txt` — the whole corpus inlined. The MDX totals ~139 KB, roughly
  35k tokens, so it fits in a single ingest.
- `/docs/<slug>.md` — clean markdown per page, served by a route handler behind
  a rewrite. The public URL stays under `/docs/`, so the existing
  `Disallow: /api/` rule does not block it.

`utils/seo/markdown.ts` strips frontmatter, unwraps
`<ComponentSource code={`…`} />` into fenced code blocks, and replaces
`<ComponentPreview name='X' />` with a text marker naming the example.

### 4. Per-page Open Graph images

`app/docs/[[...slug]]/opengraph-image.tsx` reuses the existing card design with
the page title as the headline and the frontmatter description beneath it.
`generateImageMetadata` plus the route's `generateStaticParams` make these
build-time artefacts, so there is no runtime cost.

### 5. Structured data

The root layout's four sibling blocks become one `@graph` with stable `@id`s
(`#website`, `#organization`, `#software`), so `Organization` is referenced
rather than duplicated. On top of that:

- `/` gains an `ItemList` of the components, grounded in the real `COMPONENTS`
  constant. This is what lets an assistant answer "what components does this
  have?" without inference.
- `/docs` gains `CollectionPage` plus an `ItemList` of all pages.
- each component page gains `TechArticle` with real dates and
  `isPartOf: { '@id': '#website' }`, alongside the existing breadcrumb.

Deliberately excluded: `SearchAction`, because fumadocs search is a dialog with
no URL and a schema pointing nowhere is worse than none; and `FAQPage`, because
the site has no FAQ content and inventing one to win a rich result is what
earns a manual action.

### 6. Crawl signals and fixes

- `robots.ts`: explicit `allow` for `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`,
  `ClaudeBot`, `Claude-User`, `PerplexityBot`, `Google-Extended`,
  `Applebot-Extended`, `CCBot`. Implied by `*` today, but explicit is durable
  and survives someone later tightening the wildcard.
- `sitemap.ts`: real per-page `lastModified`, plus each entry's OG image.
- Docs `generateMetadata`: real `publishedTime` / `modifiedTime`.
- `typograpy.mdx` renamed to `typography.mdx` with a 308 redirect.
- `manifest.ts`: 192 and 512 PNG icons.

## Verification

The repo has no test runner, so verification follows its existing convention: a
`scripts/check-seo.mjs` behind `npm run check:seo`, asserting against a real
build that every doc appears in the sitemap and in `llms.txt`, that no page is
missing a description, that every `.md` route resolves, and that no page emits
a duplicate canonical. Backed by a production build and a live request to each
new route.

## Out of scope

Core Web Vitals and bundle work, an FAQ content section, `hreflang` for Indian
languages, and a `/search` results page.
