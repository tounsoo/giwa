import {
  Button as TodaeButton,
  Loader,
  type ButtonRenderedProps,
  type ButtonRenderProps,
  type ButtonRootProps,
  type ButtonVariant,
} from "@tounsoo/todae";
import type { ReactNode } from "react";
import { hasSlotContent } from "./slots";

export type ButtonIconPosition = "start" | "end";
export type { ButtonRenderProps, ButtonVariant };

interface GiwaButtonOwnProps {
  icon?: ReactNode;
  iconPosition?: ButtonIconPosition;
  loading?: boolean;
  children: ReactNode;
}

export type ButtonNativeProps = Omit<ButtonRootProps, "children"> & GiwaButtonOwnProps;
export type ButtonRenderModeProps = Omit<ButtonRenderedProps, "children"> & GiwaButtonOwnProps;
export type ButtonProps = ButtonNativeProps | ButtonRenderModeProps;

function renderButtonContent(
  children: ReactNode,
  icon: ReactNode,
  iconPosition: ButtonIconPosition,
  loading: boolean,
): ReactNode {
  const showIcon = !loading && hasSlotContent(icon);
  return (
    <>
      {loading ? (
        <TodaeButton.Icon>
          <Loader.Root variant="spinner" aria-hidden="true" />
        </TodaeButton.Icon>
      ) : showIcon && iconPosition === "start" ? (
        <TodaeButton.Icon>{icon}</TodaeButton.Icon>
      ) : null}
      {children}
      {showIcon && iconPosition === "end" ? <TodaeButton.Icon>{icon}</TodaeButton.Icon> : null}
    </>
  );
}

export function Button(props: ButtonProps) {
  if (props.render !== undefined) {
    const {
      variant = "secondary",
      icon,
      iconPosition = "start",
      loading = false,
      className,
      children,
      onClick,
      "aria-busy": ariaBusy,
      "aria-disabled": ariaDisabled,
      ...rest
    } = props;
    const rootClassName = ["giwa-button", className].filter(Boolean).join(" ");

    return (
      <TodaeButton.Root
        {...rest}
        variant={variant}
        className={rootClassName}
        aria-busy={loading ? true : ariaBusy}
        aria-disabled={loading ? true : ariaDisabled}
        onClick={loading ? undefined : onClick}
      >
        {renderButtonContent(children, icon, iconPosition, loading)}
      </TodaeButton.Root>
    );
  }

  const {
    variant = "secondary",
    type = "button",
    icon,
    iconPosition = "start",
    loading = false,
    className,
    children,
    onClick,
    "aria-busy": ariaBusy,
    "aria-disabled": ariaDisabled,
    ...rest
  } = props;
  const rootClassName = ["giwa-button", className].filter(Boolean).join(" ");

  return (
    <TodaeButton.Root
      {...rest}
      type={type}
      variant={variant}
      className={rootClassName}
      aria-busy={loading ? true : ariaBusy}
      aria-disabled={loading ? true : ariaDisabled}
      onClick={loading ? undefined : onClick}
    >
      {renderButtonContent(children, icon, iconPosition, loading)}
    </TodaeButton.Root>
  );
}
