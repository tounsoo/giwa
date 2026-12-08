import { Kbd as TodaeKbd, type KbdRootProps } from "@tounsoo/todae";

export type KbdProps = KbdRootProps;

export function Kbd({ className, ...rest }: KbdProps) {
  const rootClassName = ["giwa-kbd", className].filter(Boolean).join(" ");
  return <TodaeKbd.Root className={rootClassName} {...rest} />;
}
