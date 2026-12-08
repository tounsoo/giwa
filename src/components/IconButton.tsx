import { Button, type ButtonRootProps, type ButtonVariant } from "@tounsoo/todae";
import type { ReactNode } from "react";

export type IconButtonVariant = Extract<
  ButtonVariant,
  "primary" | "secondary" | "ghost" | "critical"
>;

export type IconButtonProps = Omit<ButtonRootProps, "children" | "variant" | "aria-label"> & {
  icon: ReactNode;
  "aria-label": string;
  variant?: IconButtonVariant;
  children?: never;
};

export function IconButton({
  icon,
  "aria-label": ariaLabel,
  variant = "ghost",
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <Button.Root type={type} variant={variant} aria-label={ariaLabel} {...props}>
      <Button.Icon>{icon}</Button.Icon>
    </Button.Root>
  );
}
