# Textarea

Controlled multi-line text area wrapping Todae `Field.Textarea` and optional `Field.Counter` cleanly standalone or inside `<FormField>`.

## Import

```tsx
import { FormField, Textarea } from "@tounsoo/giwa";
```

## Usage

```tsx
<FormField label="Translation notes" name="notes">
  <Textarea value={notes} onValueChange={setNotes} rows={3} autoGrow maxLength={240} showCounter />
</FormField>
```

## Props & Rules

- `value: string` (required) with `onValueChange?: (value: string) => void` and/or `onChange`
- `rows?: number`, `maxRows?: number`, `autoGrow?: boolean`, `highlights?: readonly TextareaHighlight[]`, `maxLength?: number`
- `showCounter?: boolean` (default `false`) renders `Field.Counter` beside the textarea.
- Standalone shell props (`id`, `name`, `disabled`, `invalid`, `customValidity`, `shellClassName`) render a `Field.Root` wrapper automatically when rendered outside `<FormField>`, and forward safely without double-wrapping when nested inside `<FormField>`.
