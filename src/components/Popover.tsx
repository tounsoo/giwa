import {
  composeRefs,
  Popover as TodaePopover,
  usePopover,
  type PopoverCloseReason,
  type PopoverHaspopup,
  type PopoverTriggerWire,
  type PopoverWire,
} from "@tounsoo/todae";
import {
  useCallback,
  useId,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { Button, type ButtonVariant } from "./Button";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type { PopoverCloseReason, PopoverHaspopup, PopoverTriggerWire };

type PopoverTriggerMode =
  | {
      triggerLabel: ReactNode;
      triggerVariant?: ButtonVariant;
      triggerAriaLabel?: string;
      triggerClassName?: string;
      triggerDisabled?: boolean;
      renderTrigger?: never;
    }
  | {
      renderTrigger: (props: PopoverTriggerWire) => ReactElement;
      triggerLabel?: never;
      triggerVariant?: never;
      triggerAriaLabel?: never;
      triggerClassName?: never;
      triggerDisabled?: never;
    };

type PopoverNameProps =
  | {
      title: Exclude<ReactNode, boolean | null | undefined>;
      "aria-label"?: never;
      "aria-labelledby"?: never;
    }
  | {
      title?: never;
      "aria-label": string;
      "aria-labelledby"?: never;
    }
  | {
      title?: never;
      "aria-labelledby": string;
      "aria-label"?: never;
    };

export type PopoverProps = PopoverTriggerMode &
  PopoverNameProps &
  Omit<
    ComponentPropsWithoutRef<"div">,
    | keyof PopoverWire
    | "popover"
    | "role"
    | "aria-label"
    | "aria-labelledby"
    | "children"
    | "className"
    | "style"
    | "ref"
    | "hidden"
    | "title"
    | "id"
  > & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, reason: PopoverCloseReason) => void;
    anchorRef?: RefObject<HTMLElement | null>;
    initialFocusRef?: RefObject<HTMLElement | null>;
    restoreFocusRef?: RefObject<HTMLElement | null>;
    enabled?: boolean;
    id?: string;
    haspopup?: PopoverHaspopup;
    arrows?: boolean;
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    ref?: Ref<HTMLDivElement>;
    role?: never;
  };

export function Popover(props: PopoverProps) {
  const titleId = useId();
  const {
    open,
    defaultOpen,
    onOpenChange,
    anchorRef,
    initialFocusRef,
    restoreFocusRef,
    enabled,
    id,
    haspopup,
    arrows,
    children,
    className,
    style,
    ref,
    role: _role,
  } = props;

  const triggerDisabled = props.triggerLabel !== undefined ? props.triggerDisabled : false;
  const popover = usePopover({
    open,
    defaultOpen,
    onOpenChange,
    anchorRef,
    initialFocusRef,
    restoreFocusRef,
    enabled: enabled === false || triggerDisabled ? false : enabled,
    id,
    haspopup: haspopup ?? "dialog",
  });

  const popoverWire = popover.getPopoverProps();
  const forwardDivRef = useCallback(
    (node: HTMLElement | null) => {
      if (!ref) return undefined;
      const divNode = node instanceof HTMLDivElement ? node : null;
      if (typeof ref === "function") {
        return ref(divNode);
      }
      ref.current = divNode;
      return undefined;
    },
    [ref],
  );
  const mergedPopoverRef = useMemo(
    () => (ref ? composeRefs<HTMLElement>(popoverWire.ref, forwardDivRef) : popoverWire.ref),
    [forwardDivRef, popoverWire.ref, ref],
  );

  const rootClassName = ["giwa-popover", className].filter(Boolean).join(" ");
  const mergedStyle: CSSProperties = style ? { ...popoverWire.style, ...style } : popoverWire.style;
  const normalizedTriggerAriaLabel = props.triggerAriaLabel?.trim() || undefined;
  const triggerNode =
    props.renderTrigger !== undefined ? (
      props.renderTrigger(popover.getTriggerProps())
    ) : (
      <Button
        variant={props.triggerVariant ?? "secondary"}
        disabled={props.triggerDisabled}
        {...popover.getTriggerProps({
          className: props.triggerClassName,
          ...(normalizedTriggerAriaLabel ? { "aria-label": normalizedTriggerAriaLabel } : {}),
        })}
      >
        {props.triggerLabel}
      </Button>
    );

  if (props.title !== undefined) {
    const {
      title,
      "aria-label": _al,
      "aria-labelledby": _alby,
      triggerLabel: _tl,
      triggerVariant: _tv,
      triggerAriaLabel: _tal,
      triggerClassName: _tcn,
      triggerDisabled: _td,
      renderTrigger: _rt,
      open: _o,
      defaultOpen: _do,
      onOpenChange: _ooc,
      anchorRef: _ar,
      initialFocusRef: _ifr,
      restoreFocusRef: _rfr,
      enabled: _en,
      id: _id,
      haspopup: _hp,
      arrows: _arr,
      children: _c,
      className: _cn,
      style: _st,
      ref: _ref,
      role: _r,
      ...restNative
    } = props;
    const hasTitle = hasSlotContent(title);

    return (
      <>
        {triggerNode}
        {hasTitle ? (
          <TodaePopover.Root
            {...restNative}
            id={popoverWire.id}
            open={popoverWire.open}
            ref={mergedPopoverRef}
            style={mergedStyle}
            onPointerDown={popoverWire.onPointerDown}
            onClick={popoverWire.onClick}
            arrows={arrows}
            role="dialog"
            aria-labelledby={titleId}
            hidden={!popover.open || undefined}
            className={rootClassName}
          >
            <Text as="h2" id={titleId} textRole="title" className="giwa-popover__title">
              {title}
            </Text>
            {children}
          </TodaePopover.Root>
        ) : (
          <TodaePopover.Root
            {...restNative}
            id={popoverWire.id}
            open={popoverWire.open}
            ref={mergedPopoverRef}
            style={mergedStyle}
            onPointerDown={popoverWire.onPointerDown}
            onClick={popoverWire.onClick}
            arrows={arrows}
            hidden={!popover.open || undefined}
            className={rootClassName}
          >
            {children}
          </TodaePopover.Root>
        )}
      </>
    );
  }

  if (props["aria-labelledby"] !== undefined) {
    const {
      title: _t,
      "aria-label": _al,
      "aria-labelledby": ariaLabelledBy,
      triggerLabel: _tl,
      triggerVariant: _tv,
      triggerAriaLabel: _tal,
      triggerClassName: _tcn,
      triggerDisabled: _td,
      renderTrigger: _rt,
      open: _o,
      defaultOpen: _do,
      onOpenChange: _ooc,
      anchorRef: _ar,
      initialFocusRef: _ifr,
      restoreFocusRef: _rfr,
      enabled: _en,
      id: _id,
      haspopup: _hp,
      arrows: _arr,
      children: _c,
      className: _cn,
      style: _st,
      ref: _ref,
      role: _r,
      ...restNative
    } = props;
    const trimmedAriaLabelledBy = ariaLabelledBy.trim();
    const hasLabelledBy = trimmedAriaLabelledBy.length > 0;

    return (
      <>
        {triggerNode}
        {hasLabelledBy ? (
          <TodaePopover.Root
            {...restNative}
            id={popoverWire.id}
            open={popoverWire.open}
            ref={mergedPopoverRef}
            style={mergedStyle}
            onPointerDown={popoverWire.onPointerDown}
            onClick={popoverWire.onClick}
            arrows={arrows}
            role="dialog"
            aria-labelledby={trimmedAriaLabelledBy}
            hidden={!popover.open || undefined}
            className={rootClassName}
          >
            {children}
          </TodaePopover.Root>
        ) : (
          <TodaePopover.Root
            {...restNative}
            id={popoverWire.id}
            open={popoverWire.open}
            ref={mergedPopoverRef}
            style={mergedStyle}
            onPointerDown={popoverWire.onPointerDown}
            onClick={popoverWire.onClick}
            arrows={arrows}
            hidden={!popover.open || undefined}
            className={rootClassName}
          >
            {children}
          </TodaePopover.Root>
        )}
      </>
    );
  }

  const {
    title: _t,
    "aria-label": ariaLabel,
    "aria-labelledby": _alby,
    triggerLabel: _tl,
    triggerVariant: _tv,
    triggerAriaLabel: _tal,
    triggerClassName: _tcn,
    triggerDisabled: _td,
    renderTrigger: _rt,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    anchorRef: _ar,
    initialFocusRef: _ifr,
    restoreFocusRef: _rfr,
    enabled: _en,
    id: _id,
    haspopup: _hp,
    arrows: _arr,
    children: _c,
    className: _cn,
    style: _st,
    ref: _ref,
    role: _r,
    ...restNative
  } = props;
  const trimmedAriaLabel = ariaLabel.trim();
  const hasAriaLabel = trimmedAriaLabel.length > 0;

  return (
    <>
      {triggerNode}
      {hasAriaLabel ? (
        <TodaePopover.Root
          {...restNative}
          id={popoverWire.id}
          open={popoverWire.open}
          ref={mergedPopoverRef}
          style={mergedStyle}
          onPointerDown={popoverWire.onPointerDown}
          onClick={popoverWire.onClick}
          arrows={arrows}
          role="dialog"
          aria-label={trimmedAriaLabel}
          hidden={!popover.open || undefined}
          className={rootClassName}
        >
          {children}
        </TodaePopover.Root>
      ) : (
        <TodaePopover.Root
          {...restNative}
          id={popoverWire.id}
          open={popoverWire.open}
          ref={mergedPopoverRef}
          style={mergedStyle}
          onPointerDown={popoverWire.onPointerDown}
          onClick={popoverWire.onClick}
          arrows={arrows}
          hidden={!popover.open || undefined}
          className={rootClassName}
        >
          {children}
        </TodaePopover.Root>
      )}
    </>
  );
}
