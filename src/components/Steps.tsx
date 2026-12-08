import {
  Steps as TodaeSteps,
  type StepsRootProps,
  type StepsStatus,
  type StepsVariant,
} from "@tounsoo/todae";
import type { ReactNode } from "react";

export type { StepsStatus, StepsVariant };

export interface StepItem {
  readonly id?: string;
  readonly label: ReactNode;
  readonly status?: StepsStatus;
  readonly statusLabel?: string;
}

export type StepsProps = Omit<StepsRootProps, "children"> & {
  steps: readonly StepItem[];
  children?: never;
};

export function Steps({
  steps,
  variant = "progress",
  className,
  children: _children,
  ...rest
}: StepsProps) {
  const rootClassName = ["giwa-steps", className].filter(Boolean).join(" ");

  return (
    <TodaeSteps.Root variant={variant} className={rootClassName} {...rest}>
      {steps.map((step, index) => (
        <TodaeSteps.Item
          key={step.id ?? `step-${index}`}
          status={step.status}
          statusLabel={step.statusLabel}
        >
          {step.label}
        </TodaeSteps.Item>
      ))}
    </TodaeSteps.Root>
  );
}
