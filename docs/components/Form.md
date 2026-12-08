# Form

Constraint-validated form container wrapping Todae `Form.Root` (`noValidate` + localized validation errors) and optional `Form.Summary`.

## Import

```tsx
import { Button, Form, FormActions, FormField, TextInput } from "@tounsoo/giwa";
```

## Usage

```tsx
<Form showSummary errors={serverErrors} onSubmit={handleSubmit}>
  <FormField label="Workspace name" name="name" autoError>
    <TextInput value={name} onValueChange={setName} required />
  </FormField>
  <FormActions
    primary={
      <Button type="submit" variant="primary">
        Save
      </Button>
    }
  />
</Form>
```

## Props & Rules

- `showSummary?: boolean` (default `false`): renders `Form.Summary` at the top of the form when invalid fields exist on submit.
- `summaryTitle?: ReactNode` and `renderSummary?: (fields: readonly FormInvalidField[]) => ReactNode`
- `errors?: FormErrors`: server validation messages keyed by control `name`.
- `onSubmit?: FormRootProps["onSubmit"]`, `onReset?: FormRootProps["onReset"]`: lifecycle handlers for validated submission and error-state clearing on reset.
- Enforce `giwa/single-primary-action`: keep at most one `variant="primary"` / `type="submit"` commit action inside `<Form>`.
