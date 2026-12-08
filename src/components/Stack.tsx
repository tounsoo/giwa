import {
  Stack as TodaeStack,
  type StackAlign,
  type StackAs,
  type StackDirection,
  type StackGap as TodaeStackGap,
  type StackJustify,
  type StackRootProps,
} from "@tounsoo/todae";

export type { StackAlign, StackAs, StackDirection, StackJustify };

export type GiwaLayoutGap = "tight" | "inline" | "group" | "section" | "card" | "page";
export type StackGap = TodaeStackGap | GiwaLayoutGap;

export type StackProps = Omit<StackRootProps, "gap"> & {
  gap?: StackGap;
};

const GIWA_LAYOUT_GAP_SET: ReadonlySet<string> = new Set<GiwaLayoutGap>([
  "tight",
  "inline",
  "group",
  "section",
  "card",
  "page",
]);

function isGiwaLayoutGap(gap: StackGap): gap is GiwaLayoutGap {
  return GIWA_LAYOUT_GAP_SET.has(gap);
}

export function Stack({ direction = "column", gap = "normal", className, ...props }: StackProps) {
  const rootClassName = ["giwa-stack", className].filter(Boolean).join(" ");
  if (isGiwaLayoutGap(gap)) {
    return (
      <TodaeStack.Root
        {...props}
        direction={direction}
        gap="none"
        data-giwa-gap={gap}
        className={rootClassName}
      />
    );
  }
  return <TodaeStack.Root {...props} direction={direction} gap={gap} className={rootClassName} />;
}
