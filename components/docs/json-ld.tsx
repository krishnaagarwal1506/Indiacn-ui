/** Structured data for search engines. `<` is escaped so text cannot close the script tag. */
export const JsonLd = ({ data }: { data: object }) => (
  <script
    type='application/ld+json'
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll('<', '\\u003c') }}
  />
);
