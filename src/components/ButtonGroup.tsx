import {
  Button as TodaeButton,
  type ButtonGroupProps as TodaeButtonGroupProps,
} from "@tounsoo/todae";

export type ButtonGroupProps = TodaeButtonGroupProps;

export function ButtonGroup({ className, children, ...props }: ButtonGroupProps) {
  const rootClassName = ["giwa-button-group", className].filter(Boolean).join(" ");
  return (
    <TodaeButton.Group className={rootClassName} {...props}>
      {children}
    </TodaeButton.Group>
  );
}
