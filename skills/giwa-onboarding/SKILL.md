---
name: giwa-onboarding
description: Compose multi-step guided onboarding flows with Steps, contextual Coachmark spot-tips, FormSection/FormField inputs, and single primary FormActions navigation.
---

# Onboarding Skill

Use this pattern for multi-step setup wizards, first-run tours, and workspace activation flows.

## Steps

1. Track the active step index and render `<Steps variant="progress" steps={...} />` mapping each milestone to `"done"`, `"current"`, or `"pending"`.
2. Attach a `targetRef` to the step anchor control and render `<Coachmark open={tourOpen} onOpenChange={setTourOpen} targetRef={targetRef} restoreFocusRef={targetRef} title={...} description={...} closeLabel={...} />` (`Coachmark` manages hidden closed state while staying mounted so `restoreFocusRef` runs cleanly).
3. Group step inputs with `<FormSection>` and `<FormField>`.
4. Render step navigation using `<FormActions>` with Back (`variant="secondary"`) and one primary Continue/Finish button (`variant="primary"`).
5. Verify step advancement, Coachmark open/dismiss, bilingual rendering, and zero `axe-core` violations.
