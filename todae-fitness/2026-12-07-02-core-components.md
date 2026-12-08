# Todae-Fitness Log: P1 Core v0 Components

```yaml
task: P1 Core v0 components (FormField, FormSection, FormActions, ConfirmDialog, PageHeader, IconButton, StatusBadge, EmptyState, Toaster)
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: misread-docs
    looked_in: dist types | docs MCP
    todae_ref: node_modules/@tounsoo/todae/dist/components/Label.d.ts
    what: Field has no Field.Label part; FormField composes Label.Root sibling inside Field.Group with manual htmlFor/id wiring
    minutes_lost: 5
    proposed_todae_change: "Document FormField-style Label.Root + Field.Group wiring prominently at top of Field overview"
  - kind: misread-types
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/Field.TextInput.d.ts
    what: Field.TextInput requires controlled value prop (no defaultValue mode), surfaced during FormField test compilation
    minutes_lost: 4
    proposed_todae_change: "Document controlled-only value requirement on Field input parts in Field docs intro"
  - kind: workaround
    looked_in: dist types
    todae_ref: node_modules/@tounsoo/todae/dist/components/ErrorMessage.d.ts
    what: ErrorMessage.Root without id logs a dev warning outside Form.Root and Todae exports no hook to detect an enclosing Form.Root; FormField adds autoError prop
    minutes_lost: 6
    proposed_todae_change: "Make ErrorMessage.Root without id a silent no-op outside Form.Root or export useFormScope"
  - kind: workaround
    looked_in: dist JS | docs MCP
    todae_ref: node_modules/@tounsoo/todae/dist/components/Dialog.d.ts
    what: Dialog.Root relies on Element.checkVisibility() and native HTMLDialogElement cancel events which jsdom lacks; required test setup polyfills
    minutes_lost: 15
    proposed_todae_change: "Export an official @tounsoo/todae/test-setup jsdom polyfill helper or document required browser API shims"
  - kind: workaround
    looked_in: dist JS
    todae_ref: node_modules/@tounsoo/todae/dist/components/Toast.d.ts
    what: Toast.Region defers mounting items with setTimeout(..., 0) until the top-layer host attaches, requiring async findBy* in DOM tests
    minutes_lost: 10
    proposed_todae_change: "Document async mount timing on Toast.Region for unit test suites"
metrics:
  turns: 5
  lint_or_type_errors_from_todae: 2
  lines_in_giwa_wrapper: 433
```
