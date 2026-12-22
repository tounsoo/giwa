import { Drawer, Link, Splitter, VisuallyHidden } from "@tounsoo/todae";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { useGiwa } from "../providers/GiwaProvider";
import { IconButton } from "./IconButton";
import { hasSlotContent } from "./slots";
import { Text } from "./Text";

export type AppShellProps = {
  readonly brand: ReactNode;
  readonly sidebar: ReactNode;
  readonly children: ReactNode;
  readonly headerActions?: ReactNode;
  readonly narrowBreakpoint?: string;
  readonly defaultSidebarWidth?: number;
  readonly minSidebarWidth?: number;
  readonly maxSidebarWidth?: number;
  readonly drawerTitle?: string;
} & Omit<ComponentPropsWithRef<"div">, "children">;

function SidebarToggleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="6" y1="2.5" x2="6" y2="13.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function AppShell({
  brand,
  sidebar,
  children,
  headerActions,
  narrowBreakpoint = "(min-width: 48rem)",
  defaultSidebarWidth = 240,
  minSidebarWidth = 180,
  maxSidebarWidth = 360,
  drawerTitle,
  className,
  ref,
  ...rest
}: AppShellProps) {
  const { strings } = useGiwa();
  const sidebarId = useId();
  const mainId = useId();
  const navButtonRef = useRef<HTMLButtonElement>(null);

  const [wide, setWide] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return true;
    }
    return window.matchMedia(narrowBreakpoint).matches;
  });

  const [sidebarWidth, setSidebarWidth] = useState<number>(defaultSidebarWidth);
  const [lastOpenWidth, setLastOpenWidth] = useState<number>(
    defaultSidebarWidth > 0 ? defaultSidebarWidth : Math.max(minSidebarWidth, 1),
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const queryList = window.matchMedia(narrowBreakpoint);
    setWide(queryList.matches);
    if (queryList.matches) {
      setDrawerOpen(false);
    }
    const onChange = (event: MediaQueryListEvent) => {
      setWide(event.matches);
      if (event.matches) {
        setDrawerOpen(false);
      }
    };
    queryList.addEventListener("change", onChange);
    return () => {
      queryList.removeEventListener("change", onChange);
    };
  }, [narrowBreakpoint]);

  const handleResize = useCallback((nextWidth: number) => {
    if (nextWidth > 0) {
      setLastOpenWidth(nextWidth);
    }
    setSidebarWidth(nextWidth);
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setSidebarWidth((current) => (current === 0 ? lastOpenWidth : 0));
  }, [lastOpenWidth]);

  const handleOpenDrawer = useCallback(() => {
    setDrawerOpen(true);
  }, []);

  const rootClassName = ["giwa-app-shell", className].filter(Boolean).join(" ");

  return (
    <div ref={ref} className={rootClassName} {...rest}>
      <header className="giwa-app-shell__header">
        <VisuallyHidden.Root focusable>
          <Link.Root href={`#${mainId}`}>{strings.skipToContent}</Link.Root>
        </VisuallyHidden.Root>
        <IconButton
          ref={navButtonRef}
          aria-label={wide ? strings.toggleNavigation : strings.openNavigation}
          icon={<SidebarToggleIcon />}
          {...(wide
            ? { "aria-controls": sidebarId, "aria-expanded": sidebarWidth > 0 }
            : { "aria-haspopup": "dialog" as const })}
          onClick={wide ? handleToggleSidebar : handleOpenDrawer}
        />
        <Text textRole="title" as="span" weight="bold" className="giwa-app-shell__brand">
          {brand}
        </Text>
        {hasSlotContent(headerActions) ? (
          <div className="giwa-app-shell__actions">{headerActions}</div>
        ) : null}
      </header>

      <Splitter.Root
        show={wide ? "both" : "end"}
        value={sidebarWidth}
        onValueChange={handleResize}
        min={minSidebarWidth}
        max={maxSidebarWidth}
        collapsible
      >
        <Splitter.Panel id={sidebarId}>
          {wide ? <div className="giwa-app-shell__sidebar">{sidebar}</div> : null}
        </Splitter.Panel>
        <Splitter.Handle aria-label={strings.resizeNavigation} />
        <Splitter.Panel>
          <main id={mainId} tabIndex={-1} className="giwa-app-shell__main">
            {children}
          </main>
        </Splitter.Panel>
      </Splitter.Root>

      <Drawer.Root
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        side="start"
        restoreFocusRef={navButtonRef}
      >
        <Drawer.Header>
          <Drawer.Title>{drawerTitle ?? strings.navigationDrawer}</Drawer.Title>
          <Drawer.Close />
        </Drawer.Header>
        <Drawer.Body>{!wide ? sidebar : null}</Drawer.Body>
      </Drawer.Root>
    </div>
  );
}
