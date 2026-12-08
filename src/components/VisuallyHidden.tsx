import {
  VisuallyHidden as TodaeVisuallyHidden,
  type VisuallyHiddenRootProps,
} from "@tounsoo/todae";

export type VisuallyHiddenProps = VisuallyHiddenRootProps;

export function VisuallyHidden({ className, ...rest }: VisuallyHiddenProps) {
  const rootClassName = ["giwa-visually-hidden", className].filter(Boolean).join(" ");
  return <TodaeVisuallyHidden.Root className={rootClassName} {...rest} />;
}
