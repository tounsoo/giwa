# Checkbox

Accessible checkbox wrapping Todae `Checkbox.Root` with `indeterminate` state and optional caption `description` linked via `aria-describedby` outside `<label>`.

## Import

```tsx
import { Checkbox } from "@tounsoo/giwa";
```

## Usage

```tsx
<Checkbox
  checked={agreed}
  onCheckedChange={setAgreed}
  description="Applies to all active live rooms."
>
  Enable broadcast archive
</Checkbox>
```

## Props & Rules

- `children: ReactNode` (required label inside `Checkbox.Root`)
- `checked?: boolean`, `defaultChecked?: boolean`, `onCheckedChange?: (checked: boolean) => void`, `indeterminate?: boolean`
- `description?: ReactNode`: renders muted helper caption outside the `<label>` element and merges its ID into `aria-describedby`.
- Forwards `disabled`, `invalid`, `customValidity`, `name`, `value`, `ref`, and native `<input>` attributes.
