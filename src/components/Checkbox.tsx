import { Checkbox as TodaeCheckbox, type CheckboxRootProps } from "@tounsoo/todae";
import { useId, type ReactNode } from "react";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type CheckboxProps = CheckboxRootProps & {
  description?: ReactNode;
};

export function Checkbox({
  description,
  className,
  "aria-describedby": ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const descriptionId = useId();
  const rootClassName = ["giwa-checkbox", className].filter(Boolean).join(" ");
  const hasDescription = hasSlotContent(description);

  if (!hasDescription) {
    return (
      <TodaeCheckbox.Root className={rootClassName} aria-describedby={ariaDescribedBy} {...props} />
    );
  }

  const mergedDescribedBy = [ariaDescribedBy, descriptionId].filter(Boolean).join(" ");

  return (
    <div className="giwa-selection-field">
      <TodaeCheckbox.Root
        className={rootClassName}
        aria-describedby={mergedDescribedBy}
        {...props}
      />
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
