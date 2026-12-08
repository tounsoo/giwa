import { Grid as TodaeGrid, type GridRootProps } from "@tounsoo/todae";
import type { GiwaLayoutGap } from "./Stack";

export type GridGap = "none" | GiwaLayoutGap;

export type GridProps = GridRootProps & {
  gap?: GridGap;
};

export function Grid({ gap, className, ...props }: GridProps) {
  const rootClassName = ["giwa-grid", className].filter(Boolean).join(" ");
  return <TodaeGrid.Root {...props} data-giwa-gap={gap} className={rootClassName} />;
}
