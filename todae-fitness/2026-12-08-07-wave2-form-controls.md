# Todae-Fitness Log: Wave 2 Form Controls (2026-12-08)

```yaml
# todae-fitness/2026-12-08-07-wave2-form-controls.md
task: Giwa Wave 2 Form Controls (Form, TextInput, Textarea, Select, NumberInput, Checkbox, Switch, RadioGroup, Slider, ToggleGroup, OptionList) on @tounsoo/todae
todae_version: 0.13.0
todae_access: published-only
outcome: done-with-workaround
events:
  - kind: workaround
    looked_in: dist types | schema
    todae_ref: node_modules/@tounsoo/todae/dist/components/Field.Select.d.ts
    what: Field.TextInput, Field.Textarea, Field.NumberInput, and Field.Select omit disabled (and Field.Select omits id and name) so Field.Root owns field context, requiring GiwaFieldShellContext and FieldShell to synchronize child StandaloneFieldProps with FormField without double-wrapping Field.Root.
    minutes_lost: 20
    proposed_todae_change: "docs(field): document standalone vs composite Field.Root context detection and disabled/id/name ownership on Field controls"
  - kind: workaround
    looked_in: dist types | docs site
    todae_ref: node_modules/@tounsoo/todae/dist/components/ToggleGroup.d.ts
    what: Button.Root and ToggleGroup.Item inspect direct React.Children without recursing into React.Fragment, requiring Giwa wrappers to return direct node arrays or children without Fragment wrappers.
    minutes_lost: 10
    proposed_todae_change: "fix(button): flatten React.Fragment children in Button.Root and ToggleGroup.Item icon/label normalization"
  - kind: workaround
    looked_in: dist types | schema
    todae_ref: node_modules/@tounsoo/todae/dist/components/Field.DateInput.d.ts
    what: Field.DateInput, Field.TimeInput, Field.DateRangeInput, and Field.DateTimeInput require globalThis.Temporal, which is undefined in Node 22 and JSDOM, deferring Temporal wrappers out of Wave 2.
    minutes_lost: 10
    proposed_todae_change: "docs(field): note Temporal global requirement or polyfill expectations for Field.DateInput and temporal inputs"
metrics:
  turns: 4
  lint_or_type_errors_from_todae: 0
  lines_in_giwa_wrapper: 1210
```
