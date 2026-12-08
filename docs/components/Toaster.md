# Toaster & `createGiwaToaster`

App-level notification store and region wrapping Todae `createToaster` and `Toast.Region`.

## Import

```tsx
import { createGiwaToaster, Toaster } from "@tounsoo/giwa";
```

## Usage

```tsx
const toaster = createGiwaToaster();

export function AppShell() {
  return (
    <GiwaProvider locale="ko">
      <Button.Root onClick={() => toaster.add({ tone: "success", title: "Saved" })}>
        Save
      </Button.Root>
      <Toaster toaster={toaster} placement="bottom-end" />
    </GiwaProvider>
  );
}
```

## Props

- `toaster: GiwaToaster` (required)
- `placement?: ToastPlacement` (default `"bottom-end"`)
- `layout?: "stack" | "expand"` (default `"stack"`)
- `renderToast?: (toast: GiwaToastRecord) => ReactNode`
