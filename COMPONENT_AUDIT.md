# UX4G Design System — Component Audit

**Date:** 2026-08-31  
**Figma file:** UX4G Design System 2.0 Web Kit (Community)  
**Source:** `components/ui/`

---

## Summary

| Category                              | Count |
| ------------------------------------- | ----- |
| Figma pages (component pages)         | 16    |
| Built and matching Figma              | 12    |
| Figma components NOT yet built        | 4     |
| Extra components built (not in Figma) | 19    |

---

## Built Components — Correctness Review

### 1. Alert (`alert.tsx`) → Figma: Alerts/Toasts

**Status: ✅ Correct**

| Spec Item      | Figma                                                           | Code                       | Match |
| -------------- | --------------------------------------------------------------- | -------------------------- | ----- |
| Themes         | primary, secondary, success, danger, warning, info, light, dark | 8 themes via CSS vars      | ✅    |
| Border radius  | 0.25rem                                                         | `rounded` (Tailwind = 4px) | ✅    |
| Padding        | 1rem                                                            | `p-4`                      | ✅    |
| Border         | 1px solid                                                       | `border`                   | ✅    |
| Dismissible    | Close button, padding-right 3rem                                | `pr-12` + dismiss button   | ✅    |
| Sub-components | AlertTitle, AlertDescription, AlertLink, AlertIcon              | All present                | ✅    |
| Alert link     | font-weight 700                                                 | `font-bold`                | ✅    |

**Note:** Alert and Toast are separate components in code — this is architecturally correct and matches UX4G's distinction between persistent alerts and transient notifications.

---

### 2. Avatar (`avatar.tsx`) → Figma: Avatars

**Status: ✅ Correct (minor gap: no AvatarGroup)**

| Spec Item       | Figma                              | Code                                 | Match |
| --------------- | ---------------------------------- | ------------------------------------ | ----- |
| Sizes           | 24/32/40/48px                      | sm=24px, md=32px, lg=40px, xl=48px   | ✅    |
| Shapes          | Circular, Rectangular (8px radius) | circular, rectangular (`rounded-md`) | ✅    |
| Fallback colors | primary-100 bg, primary-800 text   | `bg-primary-100 text-primary-800`    | ✅    |
| Initials scale  | 11/12/14/16px per size             | Per-size text classes                | ✅    |
| Image fallback  | Auto-hide on load fail             | Radix `AvatarPrimitive.Fallback`     | ✅    |

**Gap:** Figma shows stacked/grouped avatars (AvatarGroup) — not implemented.

---

### 3. Badge (`badge.tsx`) → Figma: Badges

**Status: ✅ Correct**

| Spec Item  | Figma                                                                    | Code                      | Match |
| ---------- | ------------------------------------------------------------------------ | ------------------------- | ----- |
| Themes     | primary, secondary, success, danger, warning, info, neutral, light, dark | 9 themes                  | ✅    |
| Variants   | Filled, Outlined, Tonal                                                  | filled, outlined, tonal   | ✅    |
| Sizes      | sm, md, lg                                                               | sm=10px, md=11px, lg=12px | ✅    |
| Shapes     | Default (rounded), Pill                                                  | default, pill             | ✅    |
| Typography | label-3 scale (11px/16px)                                                | `Label2` component        | ✅    |

---

### 4. Button (`button.tsx`) → Figma: Buttons

**Status: ⚠️ Partial — limited themes**

| Spec Item           | Figma                                              | Code                                   | Match |
| ------------------- | -------------------------------------------------- | -------------------------------------- | ----- |
| Variants            | Filled, Outlined, Tonal, Text                      | filled, outlined, tonal, text          | ✅    |
| Sizes               | sm (32px), md (40px), lg (48px)                    | `h-8`, `h-10`, `h-12`                  | ✅    |
| Icon button mode    | Square, equal width/height                         | `iconButton` prop                      | ✅    |
| Loading state       | Spinner in button                                  | Inline spinner                         | ✅    |
| Prefix/Suffix icons | Leading/trailing icon slots                        | `prefixIcon`, `suffixIcon`             | ✅    |
| Themes              | primary, secondary, success, danger, warning, info | **primary, success, destructive only** | ⚠️    |
| Focus ring          | 4px primary/48%                                    | `focus:shadow-focus-primary`           | ✅    |

**Gap:** Figma defines themes for secondary, danger, warning, info buttons — code only has `primary`, `success`, `destructive`. Secondary, warning, and info button themes are missing.

---

### 5. Card (`card.tsx`) → Figma: Card

**Status: ✅ Correct**

| Spec Item        | Figma                                              | Code                 | Match |
| ---------------- | -------------------------------------------------- | -------------------- | ----- |
| Border radius    | 8px                                                | `rounded-md`         | ✅    |
| Border           | 1px neutral-100                                    | `border-neutral-100` | ✅    |
| Elevated variant | shadow-card                                        | `shadow-card`        | ✅    |
| Sub-components   | Header, Title, Description, Content, Footer, Image | All present          | ✅    |
| Footer alignment | Right-aligned, 12px gap                            | `justify-end gap-3`  | ✅    |

---

### 6. Checkbox (`checkbox.tsx`) → Figma: Checkbox

**Status: ✅ Correct**

| Spec Item        | Figma                                                  | Code                                                          | Match |
| ---------------- | ------------------------------------------------------ | ------------------------------------------------------------- | ----- |
| Size             | 18px                                                   | `size-[18px]`                                                 | ✅    |
| Border radius    | radius-xs                                              | `rounded-xs`                                                  | ✅    |
| State layer      | 40px, radius-md, primary/8% hover, primary/16% pressed | `before:` pseudo-element, `-inset-[11px]` (22px = ~40px diam) | ✅    |
| Tri-state        | Unchecked, Checked, Indeterminate                      | Radix `indeterminate` state + Minus icon                      | ✅    |
| Focus ring       | 4px primary/48%                                        | `focus-visible:shadow-focus-primary`                          | ✅    |
| Disabled opacity | 38%                                                    | `disabled:opacity-[0.38]`                                     | ✅    |

---

### 7. Chip (`chip.tsx`) → Figma: Chips

**Status: ✅ Correct**

| Spec Item      | Figma                                                       | Code                         | Match |
| -------------- | ----------------------------------------------------------- | ---------------------------- | ----- |
| Height         | 32px                                                        | `h-8` (md)                   | ✅    |
| Border radius  | 8px                                                         | `rounded-md`                 | ✅    |
| Variants       | Outlined, Filled, Tonal                                     | outlined, filled, tonal      | ✅    |
| Themes         | primary, secondary, success, danger, warning, info, neutral | 7 themes                     | ✅    |
| Sizes          | sm (28px), md (32px), lg (40px)                             | h-7, h-8, h-10               | ✅    |
| Selected state | Tonal fill + leading check icon                             | `selected` prop + Check icon | ✅    |
| Dismissible    | X button                                                    | `onDismiss` prop             | ✅    |
| Avatar slot    | Leading avatar (6x6, circular)                              | `avatar` prop                | ✅    |
| Icon slot      | Leading icon                                                | `icon` prop                  | ✅    |

---

### 8. Empty State (`empty-state.tsx`) → Figma: Empty State

**Status: ✅ Correct**

| Spec Item            | Figma                              | Code                                        | Match |
| -------------------- | ---------------------------------- | ------------------------------------------- | ----- |
| Layout               | Centered column                    | `flex flex-col items-center justify-center` | ✅    |
| Gap                  | 8px                                | `gap-2`                                     | ✅    |
| Default illustration | Empty box SVG                      | `EmptyStateIllustration` SVG                | ✅    |
| Sub-components       | Media, Title, Description, Actions | All present                                 | ✅    |
| Actions slot         | Primary button row                 | `EmptyStateActions` with `gap-3 pt-2`       | ✅    |

---

### 9. Spinner (`spinner.tsx`) → Figma: Loader

**Status: ✅ Correct**

| Spec Item       | Figma                                                                    | Code                            | Match |
| --------------- | ------------------------------------------------------------------------ | ------------------------------- | ----- |
| Default size    | 32px                                                                     | `size-8` (md)                   | ✅    |
| Animation speed | 0.75s                                                                    | `animate-spinner-border`        | ✅    |
| Variants        | Border (spin), Grow (pulse)                                              | border, grow                    | ✅    |
| Themes          | primary, secondary, success, danger, warning, info, light, dark, neutral | 9 themes                        | ✅    |
| Sizes           | sm (16px), md (32px), lg (48px)                                          | size-4, size-8, size-12         | ✅    |
| Accessibility   | Screen reader label                                                      | `role="status"` + sr-only label | ✅    |

---

### 10. Radio Group (`radio-group.tsx`) → Figma: Radio Buttons

**Status: ✅ Correct**

| Spec Item   | Figma                             | Code                                    | Match |
| ----------- | --------------------------------- | --------------------------------------- | ----- |
| Outer ring  | 20px                              | `size-5`                                | ✅    |
| Inner dot   | 10px                              | `size-2.5 rounded-full`                 | ✅    |
| Border      | 2px                               | `border-2`                              | ✅    |
| State layer | 40px, radius-md, primary/8% hover | `before:` -inset-[10px]                 | ✅    |
| Focus ring  | 4px primary/48%                   | `focus-visible:shadow-focus-primary`    | ✅    |
| Disabled    | 50% opacity, neutral border+dot   | `disabled:opacity-50` + neutral classes | ✅    |

---

### 11. Search (`search.tsx`) → Figma: Search

**Status: ✅ Correct**

| Spec Item      | Figma                       | Code                                | Match |
| -------------- | --------------------------- | ----------------------------------- | ----- |
| Default height | 56px (xl)                   | `h-14`                              | ✅    |
| Border radius  | 8px                         | `rounded-md`                        | ✅    |
| Border         | 1px neutral-100             | `border-neutral-100`                | ✅    |
| Leading icon   | 24px search icon            | `SearchIcon` + per-size classes     | ✅    |
| Hover state    | Border turns primary        | `hover:border-primary`              | ✅    |
| Focus ring     | 4px primary                 | `focus-within:shadow-focus-primary` | ✅    |
| Clear button   | X icon when value present   | `onClear` prop + X button           | ✅    |
| Trailing slot  | Voice/assistant action area | `trailing` prop                     | ✅    |
| Sizes          | sm, md, lg, xl              | h-8, h-10, h-12, h-14               | ✅    |

---

### 12. Switch (`switch.tsx`) → Figma: Toggle

**Status: ✅ Correct**

| Spec Item               | Figma                     | Code                                 | Match |
| ----------------------- | ------------------------- | ------------------------------------ | ----- |
| Track size (default)    | 52x32px                   | `h-8 w-[52px]`                       | ✅    |
| Track size (small)      | 39x24px                   | `h-6 w-[39px]`                       | ✅    |
| Checked color           | Primary                   | `data-[state=checked]:bg-primary`    | ✅    |
| Unchecked color         | neutral-200               | `bg-neutral-200`                     | ✅    |
| Thumb — unchecked       | 16px (default), 12px (sm) | `size-4`, `size-3`                   | ✅    |
| Thumb — checked (grows) | 24px (default), 18px (sm) | `data-[state=checked]:size-6`        | ✅    |
| Focus ring              | 4px primary               | `focus-visible:shadow-focus-primary` | ✅    |
| Disabled opacity        | 38%                       | `opacity-[0.38]`                     | ✅    |

---

### 13. Toast (`toast.tsx`) → Figma: Alerts/Toasts

**Status: ✅ Correct**

| Spec Item       | Figma                                                       | Code                         | Match |
| --------------- | ----------------------------------------------------------- | ---------------------------- | ----- |
| Width           | 358px                                                       | `w-[358px]`                  | ✅    |
| Border radius   | 8px                                                         | `rounded-md`                 | ✅    |
| Padding         | 12px                                                        | `p-3`                        | ✅    |
| Border          | 1px neutral-100                                             | `border-neutral-100`         | ✅    |
| Shadow          | lg                                                          | `shadow-lg`                  | ✅    |
| Status icons    | success, warning, info, error, loading                      | All 5 present                | ✅    |
| Themes          | default, primary, secondary, success, danger, warning, info | 7 themes                     | ✅    |
| Dismissible     | Close button                                                | `onDismiss` prop             | ✅    |
| Provider + hook | Context-based state                                         | `ToastProvider` + `useToast` | ✅    |

---

## Figma Components NOT Yet Built

| Figma Page                       | Description                                  | Priority |
| -------------------------------- | -------------------------------------------- | -------- |
| **Logos and Misc Icons**         | Brand logos, custom icon set                 | —        |
| **Icons - Material**             | Full Material icon library                   | —        |
| **Accessibility Bar and Widget** | Skip nav, accessibility floating widget      | High     |
| **Navbar - Header**              | Top navigation bar with logo, links, actions | High     |

---

## Extra Built Components (Not in Figma)

These components exist in `components/ui/` but have no corresponding Figma page in the design system:

| Component    | File               |
| ------------ | ------------------ |
| Accordion    | `accordion.tsx`    |
| Breadcrumb   | `breadcrumb.tsx`   |
| Button Group | `button-group.tsx` |
| Collapse     | `collapse.tsx`     |
| Dropdown     | `dropdown.tsx`     |
| Indicator    | `indicator.tsx`    |
| Label        | `label.tsx`        |
| List Group   | `list-group.tsx`   |
| Modal        | `modal.tsx`        |
| Offcanvas    | `offcanvas.tsx`    |
| Pagination   | `pagination.tsx`   |
| Popover      | `popover.tsx`      |
| Progress     | `progress.tsx`     |
| Separator    | `separator.tsx`    |
| Skeleton     | `skeleton.tsx`     |
| Stepper      | `stepper.tsx`      |
| Tabs         | `tabs.tsx`         |
| Tooltip      | `tooltip.tsx`      |
| Typography   | `typography.tsx`   |

---

## Issues Requiring Attention

### 🔴 Button Themes Incomplete

**File:** `components/ui/button.tsx`  
**Issue:** Figma defines button themes for primary, secondary, success, danger, warning, and info. Code only implements `primary`, `success`, and `destructive`. `secondary`, `warning`, and `info` button themes are missing.

### 🟡 Avatar Group Missing

**File:** `components/ui/avatar.tsx`  
**Issue:** Figma's Avatars page shows stacked/overlapping avatar groups (AvatarGroup). This composable pattern is not implemented.
