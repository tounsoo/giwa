# Giwa Design System — Visual & Motion Taste Contract (`DESIGN.md`)

This contract records **Giwa (`@tounsoo/giwa`)**'s active **Ceramic Slate × Celadon (`청자 슬레이트`)** visual and motion taste, decided with Ben (Dec 21, 2026) and grounded in Emil Kowalski's high-craft monochrome precision paired with cool architectural Korean ceramic slate and surgical Celadon Jade accents.

## Surfaces & Elevation

- **Ceramic Slate architectural framing: whisper `1px` hairline borders + quiet, refined elevation.**
  `Card`, `DataTable`, `Popover`, `Dialog`, `Drawer`, `BottomSheet`, `Tooltip`, and `Accordion` use crisp `1px` `color.border.subtle` hairlines paired with restrained slate shadows (`--giwa-shadow-control`, `--giwa-shadow-raised`, `--giwa-shadow-floating`, `--giwa-shadow-overlay`).
  Why: eliminates noisy SaaS clutter while keeping layered overlays unmistakably clear.

- **Monochrome Pine-Obsidian primary actions + recessed Ceramic Slate sidebar rail.**
  Primary `Button`s use deep Pine-Obsidian ink (`color.fg.default` fill / `color.bg.surface` text, flipping cleanly in dark mode) with full pill geometry (`--giwa-radius-full`). `AppShell` pairs a calm recessed Ceramic Slate sidebar rail (`--giwa-surface-rail`) with pure-white lifted active pills and a surgical Celadon indicator edge (`--giwa-surface-rail-accent`).

- **Sticky navigation chrome uses frosted `backdrop-filter` with mandatory fallbacks.**
  `.giwa-app-shell__header` uses `--giwa-surface-chrome`, `1px` `--giwa-surface-chrome-border`, and `blur(var(--giwa-surface-chrome-blur)) saturate(var(--giwa-surface-chrome-saturate))`. Every translucent surface MUST fall back to `--giwa-surface-chrome-solid` (blur disabled) inside `@supports not`, `@media (prefers-reduced-transparency: reduce)`, and `@media (prefers-contrast: more)`.

- **Nested high-craft corner hierarchy: `8px` / `12px` / `16px` + `9999px` pills.**
  `--giwa-radius-sm` = `0.5rem` (`8px` for inputs and compact controls), `--giwa-radius-md` = `0.75rem` (`12px` for inner panels, split accordion cards, popovers, toasts, and nav items), `--giwa-radius-lg` = `1rem` (`16px` for outer cards, tables, dialogs, and sheets), `--giwa-radius-full` = `9999px` (buttons, badges, chips, active pagination). Never reuse `--giwa-layout-*` spacing tokens as `border-radius`.

## Color

- **Ceramic Slate neutrals + Pine-Obsidian Ink + Surgical Celadon Jade (`비색 청자`, OKLCH hue `162°`).**
  Light mode pairs cool architectural slate-white (`oklch(0.962 0.005 188)`) canvas and pure porcelain surfaces (`oklch(0.998 0.001 188)`) with deep pine-obsidian ink (`oklch(0.185 0.011 190)`) and surgical Celadon Jade (`color.giwa.600` = `oklch(0.47 0.118 162)`). Dark mode pairs deep obsidian-slate (`oklch(0.135 0.007 190)`) with ceramic mist ink (`oklch(0.962 0.006 188)`) and luminous Celadon Emerald (`color.giwa.200` = `oklch(0.83 0.132 162)`).

- **All APCA light/dark contrast pairs enforced by `vp run tokens:check` must remain green (`Lc >= 60` on accents/text, `>= 30` on controls).**

## Typography & Content Wrapping

- **High-craft tracking, leading, and deliberate wrapping discipline.**
  `display` (`1.08`, `-0.03em`), `headline` (`1.16`, `-0.022em`), and `title` (`-0.012em`) use `text-wrap: balance`. `body` and `caption` use `text-wrap: pretty`. Bilingual pairing: `IBM Plex Sans` + `IBM Plex Sans KR` + `IBM Plex Mono`.

- **Atomic controls never wrap awkwardly.**
  `Button`, `Badge`, `StatusBadge`, `Chip`, `Kbd`, `DataTable` headers (`thead th`), end-aligned numeric cells (`tabular-nums`), and `AppShell` header action clusters enforce `white-space: nowrap; flex-shrink: 0`. Sidebar `Nav` links stay single-line with `text-overflow: ellipsis`, and `DataTable` frames scroll cleanly (`overflow-x: auto`) instead of crushing narrow columns.

## Spacing & Layout

- **Reserve scrollbar gutters (`html { scrollbar-gutter: stable; }`) and maintain `100dvh` layout stability.**
  Use `--giwa-layout-*` roles exclusively for spacing, never for `border-radius`.

## Motion

- **CSS-first high-craft motion engine with zero new runtime animation dependencies.**
  Express curves, durations, and springs through CSS transitions, `@starting-style`, CSS `:has()` card-splitting `Accordion` transitions, and Todae's CSS `linear()` springs (`@supports not` `cubic-bezier` fallback).

- **Zero `ease-in` exit curves; `"standard"` retuned as Giwa's crisp default.**
  Core motion durations stay strictly `< 300ms` (`140 / 180 / 220 / 260 / 290ms`), exits run strictly faster than enters (`[0.23, 1, 0.32, 1]`), `button.base.motion.press.scale` is `0.97`, `control.motion.extended.duration` is `140ms`, cold tooltips use origin-aware scale (`tooltip.motion.scale: 0.96`) plus a `0.25rem` directional entrance, horizontal single-select `ToggleGroup` slides its active thumb via CSS anchor positioning (`togglegroup.motion.duration: normal`), `BottomSheet` carries asymptotic rubber-band overdrag, `Toaster` supports placement-aware pointer swipe-to-dismiss (`swipeDirection`, default `"auto"`), and frequent actions (`CommandPalette`, warm tooltips, keyboard navigation) stay instant.

- **Ban `transition: all` (`giwa/no-transition-all`) and raw `ease-in` (`giwa/no-ease-in`) in `giwa lint` and Giwa CSS, and soften under `prefers-reduced-motion: reduce`.**

## Interaction & Copy

- **Gate all pointer hover styles in `@media (hover: hover) and (pointer: fine)`** with `touch-action: manipulation` (excluding `input[type="range"]`) and `-webkit-tap-highlight-color: transparent`.
- **Bilingual `en` / `ko` parity** via `GiwaProvider` with live interactive controls in `apps/docs` (`/playground`) and zero-hack adoption in `tounsoo/giwa-test-app`.
