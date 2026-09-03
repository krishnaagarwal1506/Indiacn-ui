import { SITE_NAME } from '@/constants';

/*
 * Colours are literal rather than theme tokens: ImageResponse renders in an
 * isolated Satori context where the app's CSS variables do not resolve.
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

const CARD_STYLE = {
  height: '100%',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  background:
    'linear-gradient(135deg, rgba(255,153,51,0.14) 0%, rgba(255,255,255,1) 45%, rgba(19,136,8,0.14) 100%)',
  color: '#0f172a',
  padding: '52px',
  fontFamily: 'sans-serif',
} as const;

const BRAND_ROW_STYLE = { display: 'flex', alignItems: 'center', gap: '16px' } as const;

const MARK_STYLE = {
  display: 'flex',
  height: '64px',
  width: '64px',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '18px',
  background: '#0f172a',
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 700,
} as const;

const BRAND_TEXT_STYLE = { display: 'flex', flexDirection: 'column' } as const;
const BRAND_NAME_STYLE = { fontSize: '26px', fontWeight: 700 } as const;
const BRAND_TAGLINE_STYLE = { fontSize: '18px', color: '#475569' } as const;

const BODY_STYLE = {
  display: 'flex',
  flexDirection: 'column',
  gap: '20px',
  maxWidth: '1000px',
} as const;

const EYEBROW_STYLE = {
  display: 'flex',
  alignSelf: 'flex-start',
  borderRadius: '999px',
  background: '#ffffff',
  border: '1px solid #cbd5e1',
  padding: '10px 18px',
  fontSize: '18px',
} as const;

const DESCRIPTION_STYLE = { fontSize: '28px', lineHeight: 1.35, color: '#334155' } as const;

/** Long component names would otherwise run past the card; step the size down instead of clipping. */
const titleSize = (title: string): number => {
  if (title.length > 34) return 60;
  if (title.length > 22) return 72;
  return 86;
};

/**
 * The shared Open Graph card.
 *
 * Both the site card and the 59 per-page docs cards render through here, so a
 * shared link looks like the same product wherever it is posted and only the
 * eyebrow, headline and blurb change.
 */
export function OgCard({
  eyebrow,
  title,
  description,
  titleFontSize,
}: {
  eyebrow: string;
  title: string;
  description: string;
  titleFontSize?: number;
}) {
  return (
    <div style={CARD_STYLE}>
      <div style={BRAND_ROW_STYLE}>
        <div style={MARK_STYLE}>IC</div>
        <div style={BRAND_TEXT_STYLE}>
          <div style={BRAND_NAME_STYLE}>{SITE_NAME}</div>
          <div style={BRAND_TAGLINE_STYLE}>Open Source UI for India</div>
        </div>
      </div>

      <div style={BODY_STYLE}>
        <div style={EYEBROW_STYLE}>{eyebrow}</div>
        <div
          style={{
            fontSize: `${titleFontSize ?? titleSize(title)}px`,
            lineHeight: 1.1,
            fontWeight: 800,
          }}
        >
          {title}
        </div>
        <div style={DESCRIPTION_STYLE}>{description}</div>
      </div>
    </div>
  );
}
