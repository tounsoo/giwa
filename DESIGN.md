# Giwa Design System — Taste & Craft Contract

Visual taste, surface, color, typography, layout, and motion standards for **Giwa** (`@tounsoo/giwa`), **Docs & Playground** (`apps/docs`), and verified **Outside Consumers** (`tounsoo/giwa-test-app`).

Rules marked **(Phase 1)** are active now. Rules marked **(Phase 2)** or **(Phase 3)** record Ben's approved target state so subsequent PRs enforce them consistently.

## Surfaces

- **(Phase 1) Elevated surfaces separate with multi-layer semi-transparent OKLCH shadows plus a `1px` hairline ring, never opaque flat borders.**
  `Card`, `Popover` (and field pickers / `Coachmark`), `Dialog`, `Drawer`, `BottomSheet`, `Tooltip`, and `Toast` override `--todae-*-shadow` using `--giwa-shadow-{raised,floating,overlay}` and set their default structural border to `var(--todae-color-bg-transparent)` (`Toast` retains its semantic status border, and `@media (prefers-contrast: more)` restores opaque `var(--todae-color-border-default)` borders).
  Why: opaque 1px borders flatten surfaces and look rigid; semi-transparent multi-layer shadows + hairline rings lift elevated containers cleanly across light and dark backgrounds and adapt to nested surfaces.
  <!-- 2026-12-11: Ben approved Q1 & Q3 ("Go") — "friendlier rounded corners, soft multi-layer shadows with subtle hairline rings... tuned per light/dark" -->

- **(Phase 1) Keep `1px` crisp structural borders on form inputs, tables, and hairline dividers.**
  Do not replace `field.border.*` or `table.*` borders with drop shadows. Keep divider rules crisp (`1px solid`).
  Why: controls that receive typed input or align dense tabular data require sharp boundaries for fast visual scanning and clear invalid/focus affordances.
  <!-- 2026-12-11: Ben approved Q3 ("Go") — "Keep inputs and tables crisply bordered" -->

- **(Phase 1) Interactive action buttons (`primary`, `secondary`, `critical`) carry subtle tactile lift (`--giwa-shadow-control`) while `ghost` stays flat.**
  `button.{primary,secondary,critical}.shadow` resolve to `--todae-shadow-control` (3-layer OKLCH contact drop + ambient micro-lift + top specular glint); `button.secondary` sits on `--todae-color-bg-elevated` with a subtle `--todae-color-border-subtle` hairline border (upgrading to `--todae-color-border-default` on hover/active) so standalone buttons feel lifted while `ButtonGroup` and `ToggleGroup` preserve joined boundaries where Todae zeroes `--_lift` and disabled states keep clear outlines.
  Why: primary and secondary buttons read as pushable objects without dropping group borders or drawing heavy contrast boxes.
  <!-- 2026-12-11: Ben approved Q1 & Q3 ("Go") — "tactile, modern B2C polish" -->

- **(Phase 1) Sticky navigation chrome uses translucent `backdrop-filter` with mandatory reduced-transparency and high-contrast fallbacks.**
  `.giwa-app-shell__header` uses `--giwa-surface-chrome`, `1px` `--giwa-surface-chrome-border`, and `blur(var(--giwa-surface-chrome-blur)) saturate(var(--giwa-surface-chrome-saturate))`. Every translucent surface MUST fall back to `--giwa-surface-chrome-solid` (blur disabled) inside `@supports not`, `@media (prefers-reduced-transparency: reduce)`, and `@media (prefers-contrast: more)`.
  Why: frosted chrome lets scrolled content softly bleed beneath sticky headers on capable devices while guaranteeing legibility for users who reduce transparency or boost contrast.
  <!-- 2026-12-11: Ben approved Q3 ("Go") — "Add translucent backdrop-filter chrome with a prefers-reduced-transparency fallback" -->

- **(Phase 1) Rounded corner hierarchy is `6px` / `10px` / `16px`, with `9999px` preserved for pills.**
  `--giwa-radius-sm` = `0.375rem` (`6px`), `--giwa-radius-md` = `0.625rem` (`10px`), `--giwa-radius-lg` = `1rem` (`16px`), `--giwa-radius-full` = `9999px`. Never reuse `--giwa-layout-*` spacing tokens as `border-radius`.
  Why: moving from Todae's tight `2 / 5 / 8px` to `6 / 10 / 16px` gives Giwa approachable B2C warmth across chips/badges, buttons/fields/popovers, and cards/dialogs without losing structural precision.
  <!-- 2026-12-11: Ben approved Q3 ("Go") — "Radii go 2/5/8px -> 6/10/16px (pills stay 9999px)" -->

## Color

- **(Phase 1) Ceramic Indigo (`oklch` hue `258`) and bilingual `IBM Plex` typography remain the visual anchor.**
  Do not shift brand accent hue `258` or break the 11-step `color.giwa.50..950` scale. All light and dark `color.surface.*` and `shadow.*` tokens define paired entries in both `tokens/appearance/light.json` and `tokens/appearance/dark.json`.
  Why: anchors Giwa's recognizable identity while giving light and dark modes dedicated surface translucency and shadow contrast.
  <!-- 2026-12-11: Ben approved Q3 ("Go") — "keep Ceramic Indigo (258°) and the IBM Plex EN/KR pairing as the anchor" -->

- **(Phase 1) All 61 APCA light/dark contrast pairs enforced by `vp run tokens:check` must remain green.**
  Keep comfortable default density unchanged and verify every token change against `tokens:check` across both `light` and `dark` contexts.
  Why: tactile softness and translucent chrome may never compromise WCAG/APCA text or indicator legibility.
  <!-- 2026-12-11: Ben approved Q3 ("Go") — "keep the current comfortable density, and keep all 61 APCA light/dark contrast pairs passing" -->

## Typography

- **(Phase 1) Tracking and leading scale inversely with type size.**
  `display` uses leading `1.12` and tracking `-0.025em` (`--giwa-type-display-tracking`), `headline` uses leading `1.18` and tracking `-0.02em` (`--giwa-type-headline-tracking`), `title` uses `-0.01em` (`--giwa-type-title-tracking`), `body` uses `0em` (`--giwa-type-body-tracking`), and `caption` uses `0.01em` (`--giwa-type-caption-tracking`). Enable `font-optical-sizing: auto` on display, headline, and appearance roots.
  Why: fixed zero tracking makes large headings look loose and small captions cramped; tightening display/headline leading and tracking creates crisp visual hierarchy across English and Korean typography.
  <!-- 2026-12-11: Ben approved Q1 & Q3 ("Go") + Apple HIG / Emil ui-cheatsheet typography rules -->

- **(Phase 1 & Ongoing) Numerical columns and live readouts use `font-variant-numeric: tabular-nums`.**
  Always align table metrics, counters, timers, and token readouts with tabular figures and `max-inline-size` prose guards where long copy wraps.
  Why: prevents horizontal number jitter as values update.
  <!-- 2026-12-11: Emil ui-cheatsheet.md & fix-layout-shift -->

## Spacing & layout

- **(Phase 1) Reserve scrollbar gutters and maintain `100dvh` layout stability.**
  Apply `html { scrollbar-gutter: stable; }` globally and avoid geometry-changing hover borders (keep base border width constant or animate box-shadow/outline instead). Use `--giwa-layout-*` roles exclusively for spacing.
  Why: opening overlays, menus, or switching scroll state must never cause horizontal layout shift.
  <!-- 2026-12-11: Emil fix-layout-shift skill -->

## Motion

- **(Phase 2) CSS-first motion engine with zero new runtime animation dependencies.**
  Keep `@tounsoo/giwa` dependency-free on motion libraries; express curves, durations, and springs through CSS transitions, `@starting-style`, WAAPI where needed, and Todae's CSS `linear()` springs (`@supports not` `cubic-bezier` fallback). Defer `motion/react`.
  <!-- 2026-12-11: Ben approved Q2 ("Go") — "CSS-first in core, with zero new runtime dependencies... Defer motion/react" -->

- **(Phase 2) Replace all `ease-in` exit curves with `cubic-bezier(0.23, 1, 0.32, 1)` (`ease-out`) and retune the `"standard"` preset as Giwa's tactile default.**
  Core motion durations stay strictly `< 300ms` (`140 / 180 / 220 / 260 / 290ms`), exits run strictly faster than enters, `button.base.motion.press.scale` is `0.97`, `control.motion.extended.duration` is `140ms`, cold tooltips use a `0.25rem` directional entrance (`tooltip.motion.offset`), and `"standard"` pairs `[0.22, 1, 0.36, 1]` / `[0.23, 1, 0.32, 1]` with gentle `linear()` springs on `Dialog` and `Popover` (`snappy`, `expressive`, and `calm` all use ease-out exits as well). Frequent actions (`CommandPalette`, warm tooltips, keyboard navigation) stay instant.
  <!-- 2026-12-11: Ben approved Q2 & Q4 ("Go") -->

- **(Phase 2) Ban `transition: all` (`giwa/no-transition-all`) and raw `ease-in` (`giwa/no-ease-in`) in `giwa lint` and Giwa CSS, and soften under `prefers-reduced-motion: reduce`.**
  Reduced motion removes transforms, slides, and spring overshoot (via Todae's automatic spring fallback + overlay offset zeroing) while preserving brief opacity/color fades (`--giwa-motion-duration-reduced: 180ms`, `ease`).
  <!-- 2026-12-11: Ben approved Q2 & Q4 ("Go") -->

## Interaction

- **(Phase 1) Gate all pointer hover styles in `@media (hover: hover) and (pointer: fine)`.**
  Touch inputs (`.giwa-app-shell` and interactive elements) use `touch-action: manipulation` and `-webkit-tap-highlight-color: transparent`. Never attach transform/hover visual shifts outside `@media (hover: hover) and (pointer: fine)`.
  Why: eliminates 300ms tap delays, Safari gray tap flashes, and sticky hover states on touch devices.
  <!-- 2026-12-11: Emil mobile-native & review-animations skills -->

- **(Phase 3) Expose live `--giwa-*` visual & motion playground controls in `apps/docs` and verify in `tounsoo/giwa-test-app`.**
  Let consumers preview radius, elevation/shadows, surface chrome, and motion presets live before exporting DTCG/CSS/TSX configs, and confirm clean zero-hack adoption in `StaffConsole`.
  <!-- 2026-12-11: Ben approved Q5 & Q6 ("Go") -->

## Copy

- **(Ongoing) Bilingual `en` / `ko` parity with concise, specific labels.**
  Every component and pattern supplies localized defaults via `GiwaProvider` without hardcoded English-only chrome.
  <!-- 2026-12-11: CODING_STANDARDS.md & GLOSSARY.md -->
