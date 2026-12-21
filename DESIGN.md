# Giwa Design System — Visual & Motion Taste Contract (`DESIGN.md`)

This contract records **Giwa (`@tounsoo/giwa`)**'s active **Dancheong // Ink (`단청 아키텍트`)** visual and motion taste, decided with Ben (Dec 21, 2026) and grounded in Korean architectural craft (raw hanji bone, deep sumi ink, _dojang_ vermilion seal stamps) paired with Swiss-modernist precision and `emilkowalski/skills` motion craft.

## Surfaces & Elevation

- **Dancheong // Ink architectural framing: crisp `1px` structural ink borders + zero-blur offset depth.**
  `Card`, `Popover`, `Dialog`, `Drawer`, `BottomSheet`, `Tooltip`, and action `Button`s (`primary`, `secondary`, `critical`) use crisp `1px` `color.border.default` ink borders paired with hard, zero-blur offset shadows (`--giwa-shadow-control`: `2px 2px 0`, `--giwa-shadow-raised`: `3px 3px 0`, `--giwa-shadow-floating`: `4px 4px 0`, `--giwa-shadow-overlay`: `6px 6px 0`).
  Why: eliminates generic blurry SaaS drop shadows in favor of unmistakable architectural print/woodblock clarity.

- **Keep `1px` crisp structural borders on form inputs, tables, and hairline dividers.**
  Do not replace `field.border.*` or `table.*` borders with blurry shadows. Keep divider rules crisp (`1px solid`).

- **Sticky navigation chrome uses frosted hanji/charcoal `backdrop-filter` with an architectural ink rule and mandatory fallbacks.**
  `.giwa-app-shell__header` uses `--giwa-surface-chrome`, `1px` `--giwa-surface-chrome-border`, and `blur(var(--giwa-surface-chrome-blur)) saturate(var(--giwa-surface-chrome-saturate))`. Every translucent surface MUST fall back to `--giwa-surface-chrome-solid` (blur disabled) inside `@supports not`, `@media (prefers-reduced-transparency: reduce)`, and `@media (prefers-contrast: more)`.

- **Micro-chamfered architectural corner hierarchy is `0px` / `2px` / `4px` (`9999px` preserved for semantic pills).**
  `--giwa-radius-sm` = `0rem` (`0px` for seal badges, chips, tags), `--giwa-radius-md` = `0.125rem` (`2px` for buttons, inputs, popovers, toasts), `--giwa-radius-lg` = `0.25rem` (`4px` for cards, dialogs, sheets), `--giwa-radius-full` = `9999px`. Never reuse `--giwa-layout-*` spacing tokens as `border-radius`.

## Color

- **Dancheong Vermilion (`단청 주홍`, OKLCH hue `26°`) on Raw Hanji Bone (Light) & Charcoal Giwa-Tile Void (Dark).**
  Light mode pairs warm hanji bone (`oklch(0.955 0.011 84)`) canvas and cream-white surfaces with deep sumi ink (`oklch(0.145 0.006 50)`) and vermilion seal accents (`color.giwa.600` = `oklch(0.49 0.19 26)`). Dark mode pairs charcoal giwa-tile void (`oklch(0.145 0.005 55)`) with raw bone text (`oklch(0.955 0.01 82)`) and luminous vermilion accents (`color.giwa.200` = `oklch(0.805 0.145 28)`).

- **All APCA light/dark contrast pairs enforced by `vp run tokens:check` must remain green (`Lc >= 60` on accents/text, `>= 30` on controls).**

## Typography

- **High-tension editorial tracking and leading scale inversely with type size.**
  `display` uses leading `1.06` and tracking `-0.035em` (`--giwa-type-display-tracking`), `headline` uses leading `1.14` and tracking `-0.025em` (`--giwa-type-headline-tracking`), `title` uses `-0.015em` (`--giwa-type-title-tracking`), `body` uses `0em` (`--giwa-type-body-tracking`), and `caption` uses `0.02em` (`--giwa-type-caption-tracking`). Enable `font-optical-sizing: auto` on display, headline, and appearance roots. Bilingual pairing: `IBM Plex Sans` + `IBM Plex Sans KR` + `IBM Plex Mono`.

- **Numerical columns and live readouts use `font-variant-numeric: tabular-nums`.**

## Spacing & Layout

- **Reserve scrollbar gutters (`html { scrollbar-gutter: stable; }`) and maintain `100dvh` layout stability.**
  Use `--giwa-layout-*` roles exclusively for spacing, never for `border-radius`.

## Motion

- **CSS-first motion engine with zero new runtime animation dependencies.**
  Express curves, durations, and springs through CSS transitions, `@starting-style`, and Todae's CSS `linear()` springs (`@supports not` `cubic-bezier` fallback).

- **Zero `ease-in` exit curves; `"standard"` retuned as Giwa's tactile default.**
  Core motion durations stay strictly `< 300ms` (`140 / 180 / 220 / 260 / 290ms`), exits run strictly faster than enters (`[0.23, 1, 0.32, 1]`), `button.base.motion.press.scale` is `0.97`, `control.motion.extended.duration` is `140ms`, cold tooltips use a `0.25rem` directional entrance, and `"standard"` pairs gentle `linear()` springs on `Dialog` and `Popover` while frequent actions (`CommandPalette`, warm tooltips, keyboard navigation) stay instant.

- **Ban `transition: all` (`giwa/no-transition-all`) and raw `ease-in` (`giwa/no-ease-in`) in `giwa lint` and Giwa CSS, and soften under `prefers-reduced-motion: reduce`.**

## Interaction & Copy

- **Gate all pointer hover styles in `@media (hover: hover) and (pointer: fine)`** with `touch-action: manipulation` (excluding `input[type="range"]`) and `-webkit-tap-highlight-color: transparent`.
- **Bilingual `en` / `ko` parity** via `GiwaProvider` with live interactive controls in `apps/docs` (`/playground`) and zero-hack adoption in `tounsoo/giwa-test-app`.
