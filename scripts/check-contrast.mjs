/**
 * Fails if any themed token pair drops below its WCAG 2.1 AA minimum in either
 * theme: 4.5:1 for text (SC 1.4.3) and 3:1 for UI boundaries such as control
 * borders, tracks and the focus ring (SC 1.4.11).
 *
 * EXCEPTIONS is empty on purpose. An entry has to name the ratio it may not drop
 * below, so a later palette change cannot quietly make an accepted pair worse.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const AA = 4.5;
const UI = 3;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Strip comments so a comment quoting `--token: value;` cannot shadow a real token.
const CSS = readFileSync(resolve(ROOT, 'app/globals.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Pull a top-level `selector { ... }` block's custom properties. */
function readBlock(selector) {
  const start = CSS.indexOf(`\n${selector} {`);
  if (start === -1) throw new Error(`block not found: ${selector}`);
  const end = CSS.indexOf('\n}', start);
  const body = CSS.slice(start, end);
  const decls = {};
  for (const [, name, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    if (!/^[\w-]+$/.test(name)) throw new Error(`${selector}: bad token name --${name}`);
    decls[name] = value.trim();
  }
  return decls;
}

/** Resolve `var(--x)` chains down to a literal colour. */
function resolveToken(name, decls, seen = new Set()) {
  if (seen.has(name)) throw new Error(`circular token: --${name}`);
  seen.add(name);
  const raw = decls[name];
  if (raw === undefined) return null;
  const varMatch = raw.match(/^var\(--([\w-]+)\)$/);
  if (varMatch) return resolveToken(varMatch[1], decls, seen);
  return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : null;
}

function channel(value) {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3)
    h = h
      .split('')
      .map(x => x + x)
      .join('');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const SEMANTICS = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'error',
  'danger',
  'warning',
  'info',
];
const BRAND = ['primary', 'secondary', 'tertiary'];
const STATUS = ['success', 'error', 'warning', 'info'];
const HOVERABLE = [...BRAND, ...STATUS];

/**
 * Every pair that must hold, as [label, backgroundToken, foregroundToken,
 * minRatio, themes?]. `themes` limits a pair to 'light' or 'dark' when a
 * component uses a different token per theme.
 */
const PAIRS = [
  // Text on a filled surface, at rest, hovered and pressed (UX4G puts
  // text-neutral-inverse on -stronger, so pressed uses inverse-foreground).
  ...SEMANTICS.map(s => [`filled ${s}`, s, `${s}-foreground`, AA]),
  ...HOVERABLE.map(s => [`filled ${s}-hover`, `${s}-hover`, `${s}-foreground`, AA]),
  ...HOVERABLE.map(s => [`filled ${s}-stronger`, `${s}-stronger`, 'inverse-foreground', AA]),
  // Brand colours double as text colours. Status colours do not: their base is
  // the fill, and status text uses the -text role (UX4G text-status-*, 800/300).
  ...[...BRAND, 'danger'].map(s => [`text-${s}`, 'neutral-0', s, AA]),
  ...STATUS.map(s => [`text-${s}-text`, 'neutral-0', `${s}-text`, AA]),
  // The alert tokens are the pre-3.4 set and are replaced when Alert is rebuilt,
  // so the new `tertiary` and `error` scales have no alert pair yet.
  ...['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark'].map(s => [
    `alert ${s}`,
    `alert-${s}-bg`,
    `alert-${s}-color`,
    AA,
  ]),
  ['inverse text', 'inverse', 'inverse-foreground', AA],
  ['body text', 'neutral-0', 'neutral', AA],
  ['body text subtle', 'neutral-subtle', 'neutral', AA],
  // Tinted surfaces: a -50 or -100 fill with text on top. The ramps mirror
  // between themes, so the only step that holds in both directions is -800 —
  // `text-primary` on `bg-primary-50` reads at 5.5:1 in light and 3.85:1 in
  // dark, which is exactly the pair this list exists to catch.
  ...SEMANTICS.flatMap(s => [
    [`tint ${s}-50`, `${s}-50`, `${s}-800`, AA],
    [`tint ${s}-100`, `${s}-100`, `${s}-800`, AA],
    [`tint ${s}-50 body`, `${s}-50`, 'neutral', AA],
  ]),
  // Status text sits on the -50 tint (UX4G bg-<status>). Not on -100 (bg-soft):
  // in dark, warning and info text on -100 read at 3.6 and 4.3:1.
  ...STATUS.map(s => [`tint ${s}-50 status`, `${s}-50`, `${s}-text`, AA]),
  // Tag (UX4G 3.4). Filled tags reuse the `filled` pairs above; outline and
  // text tags put `-text` on the page, which `text-*-text` covers.
  // Tonal warning and info swap to the -50 tint in dark: UX4G's bg-soft (800)
  // under its status text (300) reads at 3.58 and 4.30:1 there.
  ['tag tonal primary', 'primary-100', 'primary', AA],
  ...['success', 'error'].map(s => [`tag tonal ${s}`, `${s}-100`, `${s}-text`, AA]),
  ...['warning', 'info'].flatMap(s => [
    [`tag tonal ${s}`, `${s}-100`, `${s}-text`, AA, ['light']],
    [`tag tonal ${s} dark`, `${s}-50`, `${s}-text`, AA, ['dark']],
  ]),
  // Warning outline and text: secondary-800 in light (as 3.4), and the 300
  // step (our mirrored 600) in dark, where 3.4's literal 800 is unreadable.
  ['tag text warning', 'neutral-0', 'secondary-800', AA, ['light']],
  ['tag text warning dark', 'neutral-0', 'secondary-600', AA, ['dark']],
  ['tag tonal neutral', 'neutral-subtle', 'neutral', AA],
  ['tag filled neutral', 'inverse', 'inverse-foreground', AA],
  // Badge (UX4G 3.4): digits are 9px bold on the badge fill, so they need 4.5:1.
  ...[...BRAND, 'success', 'warning', 'error', 'info'].map(s => [
    `badge digit ${s}`,
    s,
    `${s}-foreground`,
    AA,
  ]),
  ['badge digit neutral', 'neutral-subtle', 'neutral', AA],
  // Avatar initials (11–24px semibold) and the number avatar's count.
  ['avatar primary', 'primary-50', 'primary-600', AA],
  ['avatar neutral', 'neutral-subtle', 'neutral-700', AA],
  // UI boundaries (SC 1.4.11). neutral-500 is the lightest step that outlines
  // a control or an unfilled track; 200–400 are for decoration only.
  ['ui focus ring on gap', 'neutral-50', 'primary', UI],
  ['ui focus ring on page', 'neutral-0', 'primary', UI],
  ['ui control border', 'neutral-0', 'neutral-500', UI],
  ['ui control border raised', 'neutral-50', 'neutral-500', UI],
  ['ui track unfilled', 'neutral-0', 'neutral-500', UI],
  ['ui track filled', 'neutral-subtle', 'primary', UI],
  ['ui error border', 'neutral-0', 'error', UI],
  // Toggle: the off track is the control's only boundary, and the thumb must
  // stand out from both tracks so its position (the state) is visible.
  ['ui toggle off track on page', 'neutral-0', 'neutral-500', UI],
  ['ui toggle thumb on off track', 'neutral-500', 'neutral-50', UI],
  ['ui toggle thumb on on track', 'primary', 'neutral-50', UI],
  // Slider: the unfilled track is #737373 in both themes (neutral-500 light,
  // neutral-400 dark), so it outlines the control on the page and the thumb
  // stands out from it and from the primary range.
  ['ui slider track on page', 'neutral-0', 'neutral-500', UI, ['light']],
  ['ui slider track on page (dark)', 'neutral-0', 'neutral-400', UI, ['dark']],
  ['ui slider thumb on track', 'neutral-500', 'neutral-0', UI, ['light']],
  ['ui slider thumb on track (dark)', 'neutral-400', 'neutral-0', UI, ['dark']],
  ['ui slider thumb on range', 'primary', 'neutral-0', UI],
  ['ui slider thumb border on page', 'neutral-0', 'neutral-500', UI],
];

/**
 * Pairs accepted below their minimum, as [theme, label, minRatio]. Each label
 * must match one in PAIRS, and the pair still fails if it drops below minRatio.
 * Keep this empty: IndiaCN meets WCAG 2.1 AA (GIGW 3.0) by changing foreground
 * tokens, not by accepting failures.
 */
const EXCEPTIONS = [];
const exceptionFor = (theme, label) => EXCEPTIONS.find(([t, l]) => t === theme && l === label);

for (const [theme, label, minRatio] of EXCEPTIONS) {
  if (!PAIRS.some(([l]) => l === label) || typeof minRatio !== 'number') {
    throw new Error(
      `bad exception [${theme}, ${label}, ${minRatio}]: unknown label or no minRatio`,
    );
  }
}

const THEMES = [
  ['light', readBlock(':root')],
  ['dark', readBlock('.dark')],
];

let failed = 0;
let accepted = 0;
let missing = 0;

for (const [themeName, decls] of THEMES) {
  console.log(`\n${themeName}`);
  for (const [label, bgToken, fgToken, min, only] of PAIRS) {
    if (only && !only.includes(themeName)) continue;
    const bg = resolveToken(bgToken, decls);
    const fg = resolveToken(fgToken, decls);

    if (!bg || !fg) {
      const which = !bg ? bgToken : fgToken;
      console.log(`  MISSING  ${label.padEnd(26)} --${which} has no value in ${themeName}`);
      missing += 1;
      continue;
    }

    const ratio = contrast(bg, fg);
    const ok = ratio >= min;
    const exception = exceptionFor(themeName, label);
    const excepted = !ok && exception && ratio >= exception[2];
    if (!ok && !excepted) failed += 1;
    if (excepted) accepted += 1;
    if (ok && exception) {
      console.log(`  NOTE     ${label} now passes; remove it from EXCEPTIONS`);
    }
    const status = ok ? 'pass' : excepted ? 'EXCEPT' : 'FAIL';
    console.log(
      `  ${status.padEnd(8)} ${label.padEnd(26)} ` +
        `${bg} on ${fg}  ${ratio.toFixed(2)}:1 (min ${min})`,
    );
  }
}

const problems = failed + missing;
if (problems > 0) {
  console.error(
    `\n${problems} problem(s): ${failed} below their minimum, ${missing} token(s) missing a theme value.`,
  );
  process.exit(1);
}
const total = THEMES.reduce(
  (n, [themeName]) =>
    n + PAIRS.filter(([, , , , only]) => !only || only.includes(themeName)).length,
  0,
);
console.log(
  accepted > 0
    ? `\n${total - accepted} of ${total} pairs clear their minimum; ${accepted} accepted exception(s).`
    : `\nAll ${total} pairs clear their minimum (${AA}:1 text, ${UI}:1 UI).`,
);
