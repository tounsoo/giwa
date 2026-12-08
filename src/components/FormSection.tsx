import { Fieldset, Stack, type FieldsetRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type FormSectionProps = {
  legend: ReactNode;
  description?: ReactNode;
  children: ReactNode;
} & Omit<FieldsetRootProps, "children">;

export function FormSection({
  legend,
  description,
  children,
  className,
  ...props
}: FormSectionProps) {
  const mergedClassName = ["giwa-form-section", className].filter(Boolean).join(" ");

  return (
    <Fieldset.Root className={mergedClassName} {...props}>
      <Fieldset.Legend>{legend}</Fieldset.Legend>
      {hasSlotContent(description) ? (
        <Text textRole="body" tone="muted">
          {description}
        </Text>
      ) : null}
      <Stack.Root gap="normal">{children}</Stack.Root>
    </Fieldset.Root>
  );
}
