import { Grid as TodaeGrid, type GridRootProps } from "@tounsoo/todae";

export type GridGap = "none" | "tight" | "inline" | "group" | "section" | "card" | "page";

export type GridProps = GridRootProps & {
  gap?: GridGap;
};

export function Grid({ gap, className, ...props }: GridProps) {
  const rootClassName = ["giwa-grid", className].filter(Boolean).join(" ");
  return <TodaeGrid.Root {...props} data-giwa-gap={gap} className={rootClassName} />;
}
