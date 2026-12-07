import { Stack, type StackJustify, type StackRootProps } from "@tounsoo/todae";
import type { ReactNode } from "react";

export type FormActionsAlign = Extract<StackJustify, "start" | "end" | "between">;

export type FormActionsProps = {
  primary: ReactNode;
  secondary?: ReactNode;
  align?: FormActionsAlign;
} & Omit<StackRootProps, "children" | "direction" | "justify" | "align">;

export function FormActions({
  primary,
  secondary,
  align = "end",
  className,
  ...props
}: FormActionsProps) {
  const mergedClassName = ["giwa-form-actions", className].filter(Boolean).join(" ");

  return (
    <Stack.Root
      direction="row"
      gap="condensed"
      align="center"
      justify={align}
      wrap
      className={mergedClassName}
      {...props}
    >
      {secondary}
      {primary}
    </Stack.Root>
  );
}
