import {
  composeRefs,
  Tooltip as TodaeTooltip,
  useTooltip,
  type TooltipContentName,
  type TooltipOpenReason,
  type TooltipTriggerWire,
  type TooltipWire,
} from "@tounsoo/todae";
import {
  useCallback,
  useMemo,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

export type { TooltipOpenReason, TooltipTriggerWire };

type WithoutHandlers<T> = {
  [K in keyof T as K extends `on${string}` ? never : K]: T[K];
};

type TooltipBaseProps = Omit<
  WithoutHandlers<ComponentPropsWithoutRef<"span">>,
  | keyof TooltipWire<true>
  | "popover"
  | "role"
  | "aria-label"
  | "aria-labelledby"
  | "children"
  | "className"
  | "content"
  | "hidden"
  | "style"
  | "id"
  | "ref"
> & {
  content: ReactNode;
  children: (props: TooltipTriggerWire) => ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: TooltipOpenReason) => void;
  showDelay?: number;
  hideDelay?: number;
  skipDelay?: number;
  enabled?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
};

export type TooltipNonInteractiveProps = TooltipBaseProps & {
  interactive?: false;
  "aria-label"?: never;
  "aria-labelledby"?: never;
};

export type TooltipInteractiveProps = TooltipBaseProps &
  TooltipContentName & {
    interactive: true;
  };

export type TooltipProps = TooltipNonInteractiveProps | TooltipInteractiveProps;

function useForwardedSpanRef(
  wireRef: (node: HTMLElement | null) => void,
  ref: Ref<HTMLSpanElement> | undefined,
) {
  const forwardSpanRef = useCallback(
    (node: HTMLElement | null) => {
      if (!ref) return undefined;
      const spanNode = node instanceof HTMLSpanElement ? node : null;
      if (typeof ref === "function") {
        return ref(spanNode);
      }
      ref.current = spanNode;
      return undefined;
    },
    [ref],
  );

  return useMemo(
    () => (ref ? composeRefs<HTMLElement>(wireRef, forwardSpanRef) : wireRef),
    [forwardSpanRef, ref, wireRef],
  );
}

function NonInteractiveTooltip({
  content,
  children,
  open,
  defaultOpen,
  onOpenChange,
  showDelay,
  hideDelay,
  skipDelay,
  enabled,
  id,
  interactive: _interactive,
  "aria-label": _al,
  "aria-labelledby": _alb,
  className,
  style,
  ref,
  ...nativeProps
}: TooltipNonInteractiveProps) {
  const tooltip = useTooltip({
    interactive: false,
    showDelay,
    hideDelay,
    skipDelay,
    open,
    defaultOpen,
    onOpenChange,
    enabled,
    id,
  });
  const wire = tooltip.getTooltipProps();
  const mergedRef = useForwardedSpanRef(wire.ref, ref);
  const rootClassName = ["giwa-tooltip", className].filter(Boolean).join(" ");
  const mergedStyle: CSSProperties = style ? { ...wire.style, ...style } : wire.style;

  return (
    <>
      {children(tooltip.getTriggerProps())}
      <TodaeTooltip.Root
        {...nativeProps}
        id={wire.id}
        open={wire.open}
        warm={wire.warm}
        interactive={wire.interactive}
        ref={mergedRef}
        style={mergedStyle}
        className={rootClassName}
      >
        {content}
      </TodaeTooltip.Root>
    </>
  );
}

function InteractiveTooltip(props: TooltipInteractiveProps) {
  const {
    content,
    children,
    open,
    defaultOpen,
    onOpenChange,
    showDelay,
    hideDelay,
    skipDelay,
    enabled,
    id,
    interactive: _interactive,
    className,
    style,
    ref,
  } = props;
  const tooltip = useTooltip({
    interactive: true,
    showDelay,
    hideDelay,
    skipDelay,
    open,
    defaultOpen,
    onOpenChange,
    enabled,
    id,
  });
  const wire = tooltip.getTooltipProps();
  const mergedRef = useForwardedSpanRef(wire.ref, ref);
  const rootClassName = ["giwa-tooltip", className].filter(Boolean).join(" ");
  const mergedStyle: CSSProperties = style ? { ...wire.style, ...style } : wire.style;

  if (props["aria-label"] !== undefined) {
    const {
      content: _c,
      children: _ch,
      open: _o,
      defaultOpen: _do,
      onOpenChange: _ooc,
      showDelay: _sd,
      hideDelay: _hd,
      skipDelay: _skd,
      enabled: _en,
      id: _id,
      interactive: _in,
      className: _cn,
      style: _st,
      ref: _r,
      "aria-label": ariaLabel,
      "aria-labelledby": _alb,
      ...nativeProps
    } = props;
    const trimmedAriaLabel = ariaLabel.trim();

    return (
      <>
        {children(tooltip.getTriggerProps())}
        {trimmedAriaLabel.length > 0 ? (
          <TodaeTooltip.Root
            {...nativeProps}
            id={wire.id}
            open={wire.open}
            warm={wire.warm}
            interactive={wire.interactive}
            ref={mergedRef}
            style={mergedStyle}
            onPointerEnter={wire.onPointerEnter}
            onPointerLeave={wire.onPointerLeave}
            aria-label={trimmedAriaLabel}
            hidden={!wire.open || undefined}
            className={rootClassName}
          >
            {content}
          </TodaeTooltip.Root>
        ) : (
          <TodaeTooltip.Root
            {...nativeProps}
            id={wire.id}
            open={wire.open}
            warm={wire.warm}
            interactive={false}
            ref={mergedRef}
            style={mergedStyle}
            hidden={!wire.open || undefined}
            className={rootClassName}
          >
            {content}
          </TodaeTooltip.Root>
        )}
      </>
    );
  }

  const {
    content: _c,
    children: _ch,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    showDelay: _sd,
    hideDelay: _hd,
    skipDelay: _skd,
    enabled: _en,
    id: _id,
    interactive: _in,
    className: _cn,
    style: _st,
    ref: _r,
    "aria-label": _al,
    "aria-labelledby": ariaLabelledBy,
    ...nativeProps
  } = props;
  const trimmedAriaLabelledBy = ariaLabelledBy?.trim() ?? "";

  return (
    <>
      {children(tooltip.getTriggerProps())}
      {trimmedAriaLabelledBy.length > 0 ? (
        <TodaeTooltip.Root
          {...nativeProps}
          id={wire.id}
          open={wire.open}
          warm={wire.warm}
          interactive={wire.interactive}
          ref={mergedRef}
          style={mergedStyle}
          onPointerEnter={wire.onPointerEnter}
          onPointerLeave={wire.onPointerLeave}
          aria-labelledby={trimmedAriaLabelledBy}
          hidden={!wire.open || undefined}
          className={rootClassName}
        >
          {content}
        </TodaeTooltip.Root>
      ) : (
        <TodaeTooltip.Root
          {...nativeProps}
          id={wire.id}
          open={wire.open}
          warm={wire.warm}
          interactive={false}
          ref={mergedRef}
          style={mergedStyle}
          hidden={!wire.open || undefined}
          className={rootClassName}
        >
          {content}
        </TodaeTooltip.Root>
      )}
    </>
  );
}

export function Tooltip(props: TooltipProps) {
  if (props.interactive === true) {
    return <InteractiveTooltip {...props} />;
  }
  return <NonInteractiveTooltip {...props} />;
}
