import { Badge, type BadgeRootProps, type BadgeTone } from "@tounsoo/todae";
import type { ReactNode } from "react";
import type { GiwaStatus } from "../locales/index";
import { useGiwa } from "../providers/GiwaProvider";

const STATUS_TO_BADGE_TONE: Readonly<Record<GiwaStatus, BadgeTone>> = {
  live: "success",
  staging: "warning",
  blocked: "critical",
  draft: "neutral",
  archived: "neutral",
  info: "info",
  success: "success",
  warning: "warning",
  critical: "critical",
};

export type StatusBadgeProps = Omit<BadgeRootProps, "tone"> & {
  status: GiwaStatus;
  tone?: never;
  children?: ReactNode;
};

export function StatusBadge({ status, children, ...props }: StatusBadgeProps) {
  const { strings } = useGiwa();

  return (
    <Badge.Root tone={STATUS_TO_BADGE_TONE[status]} {...props}>
      {children ?? strings.statusLabels[status]}
    </Badge.Root>
  );
}
