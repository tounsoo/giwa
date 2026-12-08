import { Chip as TodaeChip, type ChipRootProps, type ChipTone } from "@tounsoo/todae";

export type { ChipTone };
export type ChipProps = ChipRootProps;

export function Chip({ tone = "neutral", className, ...rest }: ChipProps) {
  const rootClassName = ["giwa-chip", className].filter(Boolean).join(" ");
  return <TodaeChip.Root tone={tone} className={rootClassName} {...rest} />;
}
