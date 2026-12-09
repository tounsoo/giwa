"use client";

import type { GiwaLocale } from "@tounsoo/giwa";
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
    const initialAppearance: "light" | "dark" =
      paramAppearance === "dark" || storedAppearance === "dark" ? "dark" : "light";

    setLocale(initialLocale);
    setAppearance(initialAppearance);
    applyPreviewTheme(initialAppearance, initialLocale);

    function isPreviewSyncMessage(
      data: unknown,
    ): data is { type: "giwa-preview-sync"; locale?: unknown; appearance?: unknown } {
      return (
        typeof data === "object" &&
        data !== null &&
        "type" in data &&
        data.type === "giwa-preview-sync"
      );
    }

    function handleMessage(event: MessageEvent<unknown>) {
      if (event.origin !== window.location.origin) return;
      if (!isPreviewSyncMessage(event.data)) return;
      const nextLocale: GiwaLocale = event.data.locale === "ko" ? "ko" : "en";
      const nextAppearance: "light" | "dark" = event.data.appearance === "dark" ? "dark" : "light";
      setLocale(nextLocale);
      setAppearance(nextAppearance);
      applyPreviewTheme(nextAppearance, nextLocale);
    }

    window.addEventListener("message", handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "giwa-preview-ready" }, window.location.origin);
    }
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <div className="giwa-docs-standalone-preview" data-appearance={appearance}>
      {renderExampleById(id, locale)}
    </div>
  );
}
