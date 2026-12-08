import { Switch as TodaeSwitch, type SwitchRootProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type SwitchProps = SwitchRootProps & {
  description?: ReactNode;
};

export function Switch({
  description,
  className,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SwitchProps) {
  const descriptionId = useId();
  const rootClassName = ["giwa-switch", className].filter(Boolean).join(" ");
  const hasDescription = hasSlotContent(description);

  if (!hasDescription) {
    return (
      <TodaeSwitch.Root className={rootClassName} aria-describedby={ariaDescribedBy} {...props} />
    );
  }

  const mergedDescribedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(" ");

  return (
    <div className="giwa-selection-field">
      <TodaeSwitch.Root className={rootClassName} aria-describedby={mergedDescribedBy} {...props} />
      <Text
        id={descriptionId}
        textRole="caption"
        tone="muted"
        className="giwa-selection-field__description"
      >
        {description}
      </Text>
    </div>
  );
}
