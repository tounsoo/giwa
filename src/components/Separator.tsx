import { Separator as TodaeSeparator, type SeparatorRootProps } from "@tounsoo/todae";

export type SeparatorProps = SeparatorRootProps & {
  decorative?: boolean;
};

export function Separator({
  decorative = false,
  "aria-hidden": ariaHidden,
  className,
  ...props
}: SeparatorProps) {
  const rootClassName = ["giwa-separator", className].filter(Boolean).join(" ");
  return (
    <TodaeSeparator.Root
      {...props}
      aria-hidden={decorative ? (ariaHidden ?? true) : ariaHidden}
      className={rootClassName}
    />
  );
}
