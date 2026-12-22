# Toaster & `createGiwaToaster`

App-level notification store and region wrapping Todae `createToaster` and `Toast.Region`.

## Import

```tsx
import { Button, GiwaProvider, Toaster, createGiwaToaster } from "@tounsoo/giwa";
```

## Usage

```tsx
const toaster = createGiwaToaster();

export function AppShell() {
  return (
    <GiwaProvider locale="ko">
      <Button onClick={() => toaster.add({ tone: "success", title: "Saved" })}>Save</Button>
      <Toaster toaster={toaster} placement="bottom-end" />
    </GiwaProvider>
  );
}
```

## Props

- `toaster: GiwaToaster` (required)
- `placement?: ToastPlacement` (default `"bottom-end"`)
- `layout?: "list" | "stack"` (default `"stack"`)
- `swipeDirection?: ToastSwipeDirection` (`"auto" | "down" | "up" | "start" | "end" | "none"`, default `"auto"`)
- `renderToast?: (toast: GiwaToastRecord) => ReactNode`
