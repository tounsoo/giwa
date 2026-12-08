import {
  ScrollArea as TodaeScrollArea,
  type ScrollAreaAxis,
  type ScrollAreaRootProps,
} from "@tounsoo/todae";

export type { ScrollAreaAxis };
export type ScrollAreaProps = ScrollAreaRootProps;

export function ScrollArea({ axis = "block", className, ...props }: ScrollAreaProps) {
  const rootClassName = ["giwa-scroll-area", className].filter(Boolean).join(" ");
  return <TodaeScrollArea.Root {...props} axis={axis} className={rootClassName} />;
}
