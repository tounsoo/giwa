import { Badge as TodaeBadge, type BadgeRootProps, type BadgeTone } from "@tounsoo/todae";

export type { BadgeTone };
export type BadgeProps = BadgeRootProps;

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  const rootClassName = ["giwa-badge", className].filter(Boolean).join(" ");
  return <TodaeBadge.Root tone={tone} className={rootClassName} {...rest} />;
}
