"use client";

import { GiwaProvider, type GiwaLocale } from "@tounsoo/giwa";
import { useEffect, useState } from "react";
import { renderExampleById, type ExampleId } from "../lib/exampleRegistry";

export interface PreviewFrameProps {
  readonly id: ExampleId;
}

function applyPreviewTheme(appearance: "light" | "dark", locale: GiwaLocale): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.documentElement.setAttribute("data-appearance", appearance);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta instanceof HTMLMetaElement) {
    meta.content = appearance;
  }
}

interface PreviewSyncPayload {
  readonly type: "giwa-preview-sync";
  readonly locale: GiwaLocale;
  readonly appearance: "light" | "dark";
}

function isPreviewSyncMessage(data: unknown): data is PreviewSyncPayload {
  if (typeof data !== "object" || data === null) return false;
  if (!("type" in data) || data.type !== "giwa-preview-sync") return false;
  const hasLocale = "locale" in data && (data.locale === "en" || data.locale === "ko");
  const hasAppearance =
    "appearance" in data && (data.appearance === "light" || data.appearance === "dark");
  return hasLocale && hasAppearance;
}

export function PreviewFrame({ id }: PreviewFrameProps) {
  const [locale, setLocale] = useState<GiwaLocale>("en");
  const [appearance, setAppearance] = useState<"light" | "dark">("light");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialLocale: GiwaLocale = params.get("locale") === "ko" ? "ko" : "en";
    const storedAppearance = (() => {
      try {
        return window.localStorage.getItem("giwa-docs-appearance");
      } catch {
        return null;
      }
    })();
    const paramAppearance = params.get("appearance");
    const systemDark =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialAppearance: "light" | "dark" =
      paramAppearance === "light" || paramAppearance === "dark"
        ? paramAppearance
        : storedAppearance === "light" || storedAppearance === "dark"
          ? storedAppearance
          : systemDark
            ? "dark"
            : "light";

    setLocale(initialLocale);
    setAppearance(initialAppearance);
    applyPreviewTheme(initialAppearance, initialLocale);

    function handleMessage(event: MessageEvent<unknown>) {
      if (event.origin !== window.location.origin) return;
      if (window.parent && window.parent !== window && event.source !== window.parent) return;
      if (!isPreviewSyncMessage(event.data)) return;
      setLocale(event.data.locale);
      setAppearance(event.data.appearance);
      applyPreviewTheme(event.data.appearance, event.data.locale);
    }

    window.addEventListener("message", handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "giwa-preview-ready" }, window.location.origin);
    }
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <GiwaProvider appearance={appearance} locale={locale} className="giwa-docs-standalone-preview">
      {renderExampleById(id, locale)}
    </GiwaProvider>
  );
}
