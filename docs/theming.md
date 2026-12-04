# Design token architecture

This project does not use a free-form color system. The theme is intentionally structured so every component can inherit the same semantic colors across both light and dark modes without hand-tuning per component.

## 0) The palette is UX4G 3.4

IndiaCN follows **UX4G 3.4** (web library v3.4.0, <https://web.ux4g.gov.in>). The ramp values are copied from the UX4G 3.4 stylesheet, not approximated. Each IndiaCN scale is one UX4G scale:

| IndiaCN scale                      | UX4G 3.4 scale                     | Role                    |
| ---------------------------------- | ---------------------------------- | ----------------------- |
| `primary`, `secondary`, `tertiary` | `primary`, `secondary`, `tertiary` | Brand                   |
| `neutral`                          | `neutral`                          | Text, surfaces, borders |
| `success`                          | `green`                            | Status                  |
| `error`                            | `red`                              | Status                  |
| `warning`                          | `orange`                           | Status                  |
| `info`                             | `cyan`                             | Status                  |
| `danger`                           | `red` (alias of `error`)           | Pre-3.4 name, see below |

Ramps run 50–900. UX4G also defines a 950 step and a 1000 step for neutral, which IndiaCN does not expose.

The base token is UX4G's `bg-<role>-strong` surface: step 600 in light and step 300 in dark. `--inverse` and `--inverse-foreground` are UX4G's inverse neutral pair (`bg-neutral-stronger` and `text-neutral-inverse`). The `*-foreground` tokens follow UX4G (inverse text on every filled `-strong` surface) except where that misses WCAG 2.1 AA; see section 3.

Dark mode (`[data-mode=dark]` upstream, the `.dark` class here) works in two layers:

- **Ramps mirror.** Each dark ramp is the light ramp reversed (section 2). That gives UX4G's dark value for the base (`-strong`), tint and surface steps. Neutral mirrors too; the one extra is `--neutral-0`, which is `#ffffff` in light and UX4G's `neutral-950` (`#0a0a0a`) in dark.
- **Semantic roles do not mirror.** For hover, pressed, status text, status icon, status border and the neutral subtle surface, UX4G picks a dark step that the mirror does not give. Those roles are their own tokens, set per theme (section 2a). Use them instead of writing `dark:` overrides.

**Focus ring.** `shadow-focus-ring` matches `--ux4g-shadow-focus-ring`: a 2px gap in UX4G's `bg-neutral` (`--neutral-50`, `#fafafa` light / `#171717` dark) and then a 2px ring in `--primary`. The page itself is `--neutral-0`.

A box-shadow is not drawn in Windows High Contrast (forced colors), so always pair the ring with `outline-hidden`, never `outline-none`:

```tsx
'focus-visible:shadow-focus-ring focus-visible:outline-hidden';
```

In Tailwind v4, `outline-hidden` removes the outline normally but sets `outline: 2px solid transparent` under `forced-colors: active`, where the system paints it in the highlight colour. `outline-none` removes it in every mode. This matches UX4G, whose own default `:focus-visible` style is an outline.

**Elevation.** `shadow-l1`, `shadow-l2` and `shadow-l3` are UX4G's `--ux4g-shadow-l1..l3`. Their colours (`--elevation-1/2/4`) are black at 4/8/16% in light and 20/30/50% in dark, as in UX4G. Use these instead of `shadow-[…]` literals.

**Responsive step-down.** UX4G shrinks some sizes at `@media (max-width: 768px)`. Use the `mobile:` variant (`@custom-variant mobile`) for those rules, not `[@media(max-width:768px)]:` literals. Tailwind's own `max-md:` is `width < 768px`, which misses 768px itself. The theme item ships the variant to consumers.

**Add, migrate, clean up.** The 3.4 tokens were added next to the pre-3.4 ones. `danger` (now an alias of `error`) and the per-colour `shadow-focus-*` utilities keep working so components can move over one at a time. Each component migrates its own usages to `error` and `shadow-focus-ring` when it is brought up to UX4G 3.4, and a final cleanup deletes `danger` and `shadow-focus-*`. Do not use the old names in new code.

The rules below are the source of truth for contributors. If they are ignored, a component can look fine in one theme and fail in another even when the code is otherwise correct.

## 1) Every semantic color has a base + foreground pair

Each theme color is defined as a pair:

```css
:root {
  --primary: #4a2bc2;
  --primary-foreground: var(--inverse-foreground);
}

.dark {
  --primary: #a391ff;
  --primary-foreground: var(--inverse-foreground);
}
```

Use the foreground token for text on a colored surface:

```tsx
<Button className='bg-primary text-primary-foreground'>Continue</Button>
```

Do not hard-code `text-neutral-0` on every colored background. The base color changes by theme, and the foreground token is the contract that keeps contrast safe.

---

## 2) Ramps are mirrored between themes

The semantic ramp is not a random 50–900 ladder. It is intentionally mirrored so a light-mode step and a dark-mode step stay visually equivalent in contrast terms.

```css
:root {
  --primary-50: #f2efff;
  --primary-100: #dcd4ff;
  --primary-200: #c0b3ff;
  --primary-300: #a391ff;
  --primary-400: #8670ff;
  --primary-500: #6a4eff;
  --primary-600: #4a2bc2;
  --primary-700: #3d239f;
  --primary-800: #301c7d;
  --primary-900: #24145c;
}

.dark {
  --primary-50: #24145c;
  --primary-100: #301c7d;
  --primary-200: #3d239f;
  --primary-300: #4a2bc2;
  --primary-400: #6a4eff;
  --primary-500: #8670ff;
  --primary-600: #a391ff;
  --primary-700: #c0b3ff;
  --primary-800: #dcd4ff;
  --primary-900: #f2efff;
}
```

The important idea is that light-mode `--primary-100` and dark-mode `--primary-800` intentionally map to the same visual weight. For the base, tint and surface steps that is exactly what UX4G does in dark, so those need no `dark:` override.

It is **not** true for every role. UX4G's dark mode re-picks the step for hover, pressed, status text, status icon and status border, and the mirror lands on the wrong step for each. Use the semantic tokens in section 2a for those.

If a component uses a raw hex instead of a token, it breaks this relationship and loses the contrast guarantees the system relies on.

---

## 2a) Per-theme semantic roles

These tokens are defined separately in `:root` and `.dark`, so one class works in both themes. Steps are UX4G palette steps (in `.dark` the token points at whichever reversed-ramp step holds that UX4G value).

| Tailwind utility    | Token              | UX4G 3.4 role                             | Light | Dark | Mirror would give |
| ------------------- | ------------------ | ----------------------------------------- | ----- | ---- | ----------------- |
| `bg-{c}-hover`      | `--{c}-hover`      | `bg-{c}-strong-hover`                     | 700   | 400  | 200               |
| `bg-{c}-stronger`   | `--{c}-stronger`   | `bg-{c}-stronger` (pressed / active)      | 800   | 200  | 100               |
| `text-{s}-text`     | `--{s}-text`       | `text-status-{s}`                         | 800   | 300  | 100               |
| `text-{s}-icon`     | `--{s}-icon`       | `icon-status-{s}` (not redefined in dark) | 600   | 600  | 300               |
| `border-{s}-border` | `--{s}-border`     | `border-color-{s}-default`                | 300   | 700  | 600               |
| `bg-neutral-subtle` | `--neutral-subtle` | `bg-neutral-subtle`                       | 200   | 800  | 700               |

- `{c}` is any of `primary`, `secondary`, `tertiary`, `success`, `error`, `warning`, `info`. UX4G 3.4 itself only names `strong-hover` and `stronger` for primary and error; the other scales follow the same pattern. (UX4G leaves `bg-error-strong-hover` at 700 in dark, which looks like an oversight; IndiaCN uses 400 like primary.)
- `{s}` is a status scale: `success`, `error`, `warning`, `info`.
- Text on `-hover` uses the scale's `-foreground`. Text on `-stronger` uses `text-inverse-foreground`, as in UX4G; this is the only colour that holds AA on every `-stronger` fill.
- Status **text** goes on the page or on the `-50` tint (UX4G `bg-{s}`). Do not put it on `-100` (`bg-{s}-soft`): in dark, warning and info text there read at 3.6 and 4.3:1.
- Status **icons** follow UX4G's 600 step in both themes. Warning and info icons are 2.4 and 2.2:1 on white, so an icon must never be the only thing that carries a status: pair it with text, or use `text-{s}-text` for a standalone icon.
- Status **borders** (300 in light) are decorative container edges, below 3:1. They must not be the only boundary of an interactive control.
- UI boundaries that identify a control (input borders, an unfilled track, a toggle's off track) must be `neutral-500` or darker: that is the lightest neutral step that clears 3:1 in both themes.

---

## 3) Base colors are UX4G 3.4; foregrounds meet AA

The base tokens are not duplicated from a single source. Each one takes UX4G's `-strong` step for its theme (600 in light, 300 in dark), to the hex.

```css
:root {
  --secondary: #a46800;
  --warning: #fa8c16;
}

.dark {
  --secondary: #ffbe6f;
  --warning: #ffc973;
}
```

Indian government sites must meet WCAG 2.1 AA (GIGW 3.0). UX4G 3.4's light-mode `text-neutral-inverse` (`#fafafa`) on its 600 fills misses AA for five scales, so IndiaCN changes **only the foreground tokens**, never a palette hex. This is a deliberate, documented departure from UX4G 3.4:

| Token                                             | UX4G 3.4  | IndiaCN (light) | Ratio         |
| ------------------------------------------------- | --------- | --------------- | ------------- |
| `--secondary-foreground`                          | `#fafafa` | `#ffffff`       | 4.61:1        |
| `--success-foreground`                            | `#fafafa` | `#ffffff`       | 4.51:1        |
| `--error-foreground`                              | `#fafafa` | `#ffffff`       | 4.57:1        |
| `--warning-foreground`                            | `#fafafa` | `#171717`       | 7.54:1        |
| `--info-foreground`                               | `#fafafa` | `#171717`       | 8.13:1        |
| status text (`text-{s}-text`, was `text-{s}` 600) | 800 / 300 | same as UX4G    | 5.43:1 and up |

Dark mode already passes with UX4G's values. `scripts/check-contrast.mjs` has no exceptions. If one is ever needed it must be an `[theme, label, minRatio]` entry in `EXCEPTIONS`, so a later palette change cannot quietly make it worse.

The consequence: do not treat a status base (`text-warning`) as a text colour. It is the fill and icon colour; text uses `text-{s}-text`.

---

## 4) `--color-*` entries in `@theme inline` generate Tailwind utilities

The values in `:root` and `.dark` are only half of the system. Tailwind utilities are generated from the `@theme inline` block:

```css
@theme inline {
  --color-primary: var(--primary);
  --color-primary-50: var(--primary-50);
  --color-primary-100: var(--primary-100);
  --color-primary-foreground: var(--primary-foreground);
}
```

This is what makes classes like `bg-primary`, `text-primary-200`, and `text-primary-foreground` work.

If a token exists in `:root` but does not also have a matching `--color-*` entry in `@theme inline`, the utility will not exist even though the CSS variable itself exists. This is one of the easiest ways to create a token that is technically present but invisible to the component layer.

---

## 5) Keyframes live outside `@theme` and must be synced separately

Animations are split across two places:

```css
@keyframes accordion-down {
  from {
    height: 0;
  }
  to {
    height: var(--radix-accordion-content-height);
  }
}

@theme inline {
  --animate-accordion-down: accordion-down 0.2s ease-out;
}
```

The `@keyframes` block defines the motion. The `--animate-*` token exposes it to utility use. If only one side is present, the animation silently does nothing in the shipped registry.

This is why the project has a theme sync step:

```bash
npm run theme:check
```

The script compares `app/globals.css` to the registry metadata so the published theme stays aligned with the source of truth.

---

## 6) Contrast and registry guards are part of the design process

Two commands exist to protect contributors from shipping broken tokens:

```bash
npm run check:contrast
npm run theme:check
```

- `npm run check:contrast` fails if any text pair drops below 4.5:1, or any UI boundary pair (focus ring, control border, track) below 3:1, in either theme. It covers fills at rest, hover and pressed, status text, tints, alerts and body text.
- `npm run theme:check` fails if `registry.json` drifts from `globals.css`. It strips CSS comments first and rejects anything that is not a plain token, so a comment can never be published as a token.
- `npm run check:registry` fails if a registry item imports a component it does not list in `registryDependencies`, or a docs snippet renders a component it does not import.

CI (`.github/workflows/ci.yml`) runs all of these on every pull request.

These are not optional cleanup tasks. They are part of the architecture and should be treated as the same quality gate as a component test.

---

## Adding a new color token checklist

Before adding a new semantic color or adjusting an existing one, check this list:

1. Add the base token in `:root` and any theme-specific override in `.dark`.
2. Add the matching foreground token (`var(--inverse-foreground)` where that clears 4.5:1, otherwise `var(--neutral-0)` or `var(--neutral-900)`), and use the foreground token instead of `text-neutral-0` on colored surfaces.
3. Fill the full ramp (`50` through `900`) from a UX4G 3.4 scale and mirror the ramp values correctly between themes.
4. Add its `-hover` and `-stronger` roles (and `-text`, `-icon`, `-border` for a status scale) to both `:root` and `.dark`, using the UX4G step for each theme (section 2a).
5. Add the matching `--color-*` entries in `@theme inline` so utility classes are generated.
6. If this token affects motion or component animation, add the matching `@keyframes` and `--animate-*` token.
7. Run:

```bash
npm run check:contrast
npm run theme:sync
npm run theme:check
```

If the checks fail, the component is not ready to merge.

---

## Practical rule of thumb

Treat every semantic color as a system contract, not an isolated CSS declaration. The token must be:

- accessible in both themes,
- mirrored across the ramp, with per-theme semantic roles where UX4G's dark mode is not a mirror,
- exported to Tailwind utilities,
- and guarded by the project’s validation scripts.

When the token architecture stays consistent, components inherit the right contrast and theme behavior automatically.
