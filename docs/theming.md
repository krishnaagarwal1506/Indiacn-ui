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

The base token is UX4G's `bg-<role>-strong` surface: step 600 in light and step 300 in dark. `--inverse` and `--inverse-foreground` are UX4G's inverse neutral pair (`bg-neutral-stronger` and `text-neutral-inverse`). Every `*-foreground` token points at `--inverse-foreground`, because UX4G 3.4 puts inverse text on every filled `-strong` surface.

Dark mode uses UX4G 3.4's dark role mapping (`[data-mode=dark]` upstream, the `.dark` class here). It is the same as mirroring each ramp (see section 2), so one ramp per scale is enough. Neutral is the one exception: its dark ramp is hand-mapped to UX4G's dark surface, border and text steps, with `--neutral-0` set to UX4G's `neutral-950`.

**Focus ring.** `shadow-focus-ring` matches `--ux4g-shadow-focus-ring`: a 2px gap in the page colour (`--neutral-50`) and then a 2px ring in `--primary`.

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

The important idea is that light-mode `--primary-100` and dark-mode `--primary-800` intentionally map to the same visual weight. This is why components built from the ramp work with no `dark:` override once the pair is correctly mirrored.

If a component uses a raw hex instead of a token, it breaks this relationship and loses the contrast guarantees the system relies on.

---

## 3) Base colors are theme-specific, and UX4G 3.4 wins over AA

The base tokens are not duplicated from a single source. Each one takes UX4G's `-strong` step for its theme (600 in light, 300 in dark).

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

IndiaCN used to step some ramps down so every pair reached 4.5:1. With UX4G 3.4 the exact UX4G value wins instead. A handful of light-mode pairs (for example white text on the `warning` and `info` bases) therefore fall below AA. They are listed in `UX4G_EXCEPTIONS` in `scripts/check-contrast.mjs` and reported as accepted UX4G 3.4 exceptions. Keyboard support and accessible names are never relaxed, and a pair that is not in that list still fails the check.

The consequence: do not treat the token as a generic brand color, and when you put text on a status colour, check the pair.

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

- `npm run check:contrast` fails if any color pair drops below AA in either light or dark mode, apart from the accepted UX4G 3.4 exceptions in `UX4G_EXCEPTIONS`, which it lists separately.
- `npm run theme:check` fails if `registry.json` drifts from `globals.css`.

These are not optional cleanup tasks. They are part of the architecture and should be treated as the same quality gate as a component test.

---

## Adding a new color token checklist

Before adding a new semantic color or adjusting an existing one, check this list:

1. Add the base token in `:root` and any theme-specific override in `.dark`.
2. Add the matching foreground token (normally `var(--inverse-foreground)`), and use the foreground token instead of `text-neutral-0` on colored surfaces.
3. Fill the full ramp (`50` through `900`) from a UX4G 3.4 scale and mirror the ramp values correctly between themes.
4. Add the matching `--color-*` entries in `@theme inline` so utility classes are generated.
5. If this token affects motion or component animation, add the matching `@keyframes` and `--animate-*` token.
6. Run:

```bash
npm run check:contrast
npm run theme:check
```

If the checks fail, the component is not ready to merge.

---

## Practical rule of thumb

Treat every semantic color as a system contract, not an isolated CSS declaration. The token must be:

- accessible in both themes,
- mirrored across the ramp,
- exported to Tailwind utilities,
- and guarded by the project’s validation scripts.

When the token architecture stays consistent, components inherit the right contrast and theme behavior automatically.
