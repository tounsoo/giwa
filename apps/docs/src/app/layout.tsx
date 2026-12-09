import "@tounsoo/giwa/styles.css";
import "./docs.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+KR:wght@400;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap";

const THEME_INIT_SCRIPT = `(function () {
  try {
    var root = document.documentElement;
    var locale = window.localStorage.getItem("giwa-docs-locale");
    if (locale === "ko" || locale === "en") {
      root.lang = locale;
    }
    var appearance = window.localStorage.getItem("giwa-docs-appearance");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (appearance === "light" || appearance === "dark") {
      root.setAttribute("data-appearance", appearance);
      if (meta) {
        meta.setAttribute("content", appearance);
      }
    }
  } catch (e) {}
})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://giwa.omsoo.design"),
  title: {
    default: "Giwa — @tounsoo/giwa Design System",
    template: "%s — Giwa",
  },
  description:
    "Opinionated React design system layered on @tounsoo/todae with --giwa-* DTCG tokens, 61 components, 9 bilingual EN/KO patterns, runnable examples, and an interactive Theme Playground.",
};

export default function RootLayout({ children }: { readonly children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
