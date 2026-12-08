# ResponsiveSheet

Adaptive overlay sheet switching between Todae `Drawer` on wide viewports and `BottomSheet` on narrow viewports via `useSheetPresentation`.

## Import

```tsx
import { ResponsiveSheet } from "@tounsoo/giwa";
```

## Usage

```tsx
<ResponsiveSheet
  open={open}
  onOpenChange={setOpen}
  title="Row details"
  description="Inspect live telemetry and annotations."
>
  <p>Sheet content</p>
</ResponsiveSheet>
```

## Rules & Accessibility

- Uses `useSheetPresentation` (`<= 640px` narrow threshold by default) or explicit `presentation="drawer" | "sheet"`.
- Renders localized `closeLabel ?? strings.close` on `Drawer.Close` / `BottomSheet.Close`.
