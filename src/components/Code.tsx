import { Code as TodaeCode, type CodeRootProps } from "@tounsoo/todae";

export type CodeProps = CodeRootProps;

export function Code({ className, ...rest }: CodeProps) {
  const rootClassName = ["giwa-code", className].filter(Boolean).join(" ");
  return <TodaeCode.Root className={rootClassName} {...rest} />;
}
