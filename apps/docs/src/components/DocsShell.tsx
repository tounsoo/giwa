"use client";

import {
  AppShell,
  Button,
  GiwaProvider,
  Link,
  Nav,
  Select,
  Text,
  type Appearance,
  type GiwaLocale,
  type NavGroupSpec,
} from "@tounsoo/giwa";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface DocsContextValue {
  readonly locale: GiwaLocale;
  readonly setLocale: (next: GiwaLocale) => void;
  readonly appearance: Appearance;
  readonly resolvedAppearance: "light" | "dark";
  readonly setAppearance: (next: Appearance) => void;
}

const DocsContext = createContext<DocsContextValue>({
  locale: "en",
  setLocale: () => {},
  appearance: "system",
  resolvedAppearance: "light",
  setAppearance: () => {},
});

export function useDocs(): DocsContextValue {
  return useContext(DocsContext);
}

const STORAGE_KEY_APPEARANCE = "giwa-docs-appearance";
const STORAGE_KEY_LOCALE = "giwa-docs-locale";

const COPY = {
  en: {
    brand: "Giwa",
    navLabel: "Docs navigation",
    drawerTitle: "Giwa Docs",
    navGuide: "Documentation",
    navInteractive: "Interactive",
    navAgent: "Agent Surfaces",
    overview: "Overview",
    components: "Components (61)",
    patterns: "Patterns (9)",
    examples: "Examples Gallery",
    playground: "Theme Playground",
    localeToggle: "한국어 (KO)",
    localeAria: "한국어 (KO) — Switch documentation language to Korean",
    appearanceLabel: "Appearance",
    appearanceSystem: "System",
    appearanceLight: "Light",
    appearanceDark: "Dark",
  },
  ko: {
    brand: "Giwa 기와",
    navLabel: "문서 내비게이션",
    drawerTitle: "Giwa 문서",
    navGuide: "가이드",
    navInteractive: "인터랙티브",
    navAgent: "에이전트 리소스",
    overview: "개요",
    components: "컴포넌트 (61)",
    patterns: "패턴 (9)",
    examples: "실행 예제 갤러리",
    playground: "테마 플레이그라운드",
    localeToggle: "English (EN)",
    localeAria: "English (EN) — 문서 언어를 영어로 전환",
    appearanceLabel: "화면 테마",
    appearanceSystem: "시스템 기본",
    appearanceLight: "라이트",
    appearanceDark: "다크",
  },
} as const;

function parseAppearance(raw: string | null): Appearance {
  if (raw === "light" || raw === "dark" || raw === "system") {
    return raw;
  }
  return "system";
}

function parseLocale(raw: string | null): GiwaLocale {
  return raw === "ko" ? "ko" : "en";
}

function syncDocumentTheme(appearance: Appearance, locale: GiwaLocale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta instanceof HTMLMetaElement) {
    meta.content = appearance === "system" ? "light dark" : appearance;
  }
  if (appearance === "system") {
    document.documentElement.removeAttribute("data-appearance");
  } else {
    document.documentElement.setAttribute("data-appearance", appearance);
  }
}

export function DocsShell({ children }: { readonly children: ReactNode }) {
  const rawPathname = usePathname() || "/";
  const pathname = rawPathname === "/" ? "/" : rawPathname.replace(/\/+$/, "") || "/";
  const [locale, setLocaleState] = useState<GiwaLocale>("en");
  const [appearance, setAppearanceState] = useState<Appearance>("system");
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    try {
      const savedAppearance = parseAppearance(window.localStorage.getItem(STORAGE_KEY_APPEARANCE));
      const savedLocale = parseLocale(window.localStorage.getItem(STORAGE_KEY_LOCALE));
      setAppearanceState(savedAppearance);
      setLocaleState(savedLocale);
      syncDocumentTheme(savedAppearance, savedLocale);
    } catch {
      // Storage blocked; keep defaults cleanly.
    }

    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    if (media) {
      setSystemDark(media.matches);
      const onMediaChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
      media.addEventListener("change", onMediaChange);
      return () => media.removeEventListener("change", onMediaChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY_APPEARANCE) {
        const nextAppearance = parseAppearance(event.newValue);
        setAppearanceState(nextAppearance);
        syncDocumentTheme(nextAppearance, locale);
      } else if (event.key === STORAGE_KEY_LOCALE) {
        const nextLocale = parseLocale(event.newValue);
        setLocaleState(nextLocale);
        syncDocumentTheme(appearance, nextLocale);
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [appearance, locale]);

  const setAppearance = useCallback(
    (next: Appearance) => {
      setAppearanceState(next);
      syncDocumentTheme(next, locale);
      try {
        if (next === "system") {
          window.localStorage.removeItem(STORAGE_KEY_APPEARANCE);
        } else {
          window.localStorage.setItem(STORAGE_KEY_APPEARANCE, next);
        }
      } catch {
        // Ignore blocked storage writes.
      }
    },
    [locale],
  );

  const setLocale = useCallback(
    (next: GiwaLocale) => {
      setLocaleState(next);
      syncDocumentTheme(appearance, next);
      try {
        window.localStorage.setItem(STORAGE_KEY_LOCALE, next);
      } catch {
        // Ignore blocked storage writes.
      }
    },
    [appearance],
  );

  const resolvedAppearance: "light" | "dark" =
    appearance === "system" ? (systemDark ? "dark" : "light") : appearance;

  const t = COPY[locale];

  const navGroups = useMemo<readonly NavGroupSpec[]>(
    () => [
      {
        id: "guide",
        label: t.navGuide,
        items: [
          {
            id: "overview",
            label: t.overview,
            href: "/",
            current: pathname === "/",
            render: (props) => <NextLink {...props} href="/" />,
          },
          {
            id: "components",
            label: t.components,
            href: "/components",
            current: pathname === "/components" || pathname.startsWith("/components/"),
            render: (props) => <NextLink {...props} href="/components" />,
          },
          {
            id: "patterns",
            label: t.patterns,
            href: "/patterns",
            current: pathname === "/patterns" || pathname.startsWith("/patterns/"),
            render: (props) => <NextLink {...props} href="/patterns" />,
          },
        ],
      },
      {
        id: "interactive",
        label: t.navInteractive,
        items: [
          {
            id: "examples",
            label: t.examples,
            href: "/examples",
            current: pathname === "/examples",
            render: (props) => <NextLink {...props} href="/examples" />,
          },
          {
            id: "playground",
            label: t.playground,
            href: "/playground",
            current: pathname === "/playground",
            render: (props) => <NextLink {...props} href="/playground" />,
          },
        ],
      },
      {
        id: "agent",
        label: t.navAgent,
        items: [
          { id: "llms", label: "llms.txt", href: "/llms.txt" },
          { id: "manifest", label: "manifest.json", href: "/manifest.json" },
          { id: "catalog", label: "tokens.catalog.json", href: "/tokens.catalog.json" },
        ],
      },
    ],
    [pathname, t],
  );

  const contextValue = useMemo<DocsContextValue>(
    () => ({ locale, setLocale, appearance, resolvedAppearance, setAppearance }),
    [appearance, locale, resolvedAppearance, setAppearance, setLocale],
  );

  return (
    <DocsContext.Provider value={contextValue}>
      <GiwaProvider appearance={appearance} locale={locale} className="giwa-docs-root">
        <AppShell
          brand={
            <Link
              href="/"
              className="giwa-docs-brand"
              render={(props) => <NextLink {...props} href="/" />}
            >
              <Text textRole="title" as="span">
                {t.brand}
              </Text>
              <Text textRole="caption" as="span" tone="muted">
                @tounsoo/giwa
              </Text>
            </Link>
          }
          drawerTitle={t.drawerTitle}
          sidebar={<Nav aria-label={t.navLabel} groups={navGroups} />}
          headerActions={
            <div className="giwa-docs-header-controls">
              <Button
                type="button"
                variant="secondary"
                aria-label={t.localeAria}
                onClick={() => setLocale(locale === "en" ? "ko" : "en")}
              >
                {t.localeToggle}
              </Button>
              <Select
                aria-label={t.appearanceLabel}
                value={appearance}
                onValueChange={(next) => setAppearance(parseAppearance(next))}
                options={[
                  { value: "system", label: t.appearanceSystem },
                  { value: "light", label: t.appearanceLight },
                  { value: "dark", label: t.appearanceDark },
                ]}
              />
            </div>
          }
        >
          <div className="giwa-docs-main-container">{children}</div>
        </AppShell>
      </GiwaProvider>
    </DocsContext.Provider>
  );
}
