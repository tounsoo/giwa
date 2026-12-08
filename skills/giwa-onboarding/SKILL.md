---
name: giwa-onboarding
description: Compose multi-step guided onboarding flows with Steps, contextual Coachmark spot-tips, FormSection/FormField inputs, and single primary FormActions navigation.
---

# Onboarding Skill

Use this pattern for multi-step setup wizards, first-run tours, and workspace activation flows.

## Steps

1. Track the active step index and render `<Steps.Root variant="progress">` mapping each milestone to `"done"`, `"current"`, or `"pending"`.
2. Attach a `targetRef` to the step anchor control and render `<Coachmark.Root open={tourOpen} hidden={!tourOpen || undefined} onOpenChange={setTourOpen} targetRef={targetRef} restoreFocusRef={targetRef} aria-label={...}>` with `<Coachmark.Title>`, `<Coachmark.Description>`, and `<Coachmark.Footer><Coachmark.Close>...</Coachmark.Close></Coachmark.Footer>` (keeping it mounted ensures `restoreFocusRef` runs cleanly on `true -> false` close).
3. Group step inputs with `<FormSection>` and `<FormField>`.
4. Render step navigation using `<FormActions>` with Back (`variant="secondary"`) and one primary Continue/Finish button (`variant="primary"`).
5. Verify step advancement, Coachmark open/dismiss, bilingual rendering, and zero `axe-core` violations.
