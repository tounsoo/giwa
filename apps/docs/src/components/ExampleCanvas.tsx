"use client";

import {
  Badge,
  Button,
  Card,
  GiwaProvider,
  Link,
  Stack,
  Text,
  type GiwaLocale,
} from "@tounsoo/giwa";
import { useCallback, useEffect, useRef, useState } from "react";
import { renderExampleById, type ExampleEntry } from "../lib/exampleRegistry";
import { CopyButton } from "./CopyButton";

export interface ExampleCanvasProps {
  readonly example: ExampleEntry;
  readonly locale?: GiwaLocale;
  readonly appearance?: "light" | "dark";
  readonly inline?: boolean;
}

export function ExampleCanvas({
  example,
  locale = "en",
  appearance = "light",
  inline = false,
}: ExampleCanvasProps) {
  const [localLocale, setLocalLocale] = useState<GiwaLocale>(locale);
  const [localAppearance, setLocalAppearance] = useState<"light" | "dark">(appearance);
  const [showCode, setShowCode] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    setLocalLocale(locale);
  }, [locale]);

  useEffect(() => {
    setLocalAppearance(appearance);
  }, [appearance]);

  const syncIframe = useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      {
        type: "giwa-preview-sync",
        locale: localLocale,
        appearance: localAppearance,
      },
      window.location.origin,
    );
  }, [localAppearance, localLocale]);

  useEffect(() => {
    if (inline) return undefined;
    syncIframe();
    function handleReady(event: MessageEvent<unknown>) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (
        typeof event.data === "object" &&
        event.data !== null &&
        "type" in event.data &&
        event.data.type === "giwa-preview-ready"
      ) {
        syncIframe();
      }
    }
    window.addEventListener("message", handleReady);
    return () => window.removeEventListener("message", handleReady);
  }, [inline, syncIframe]);

  const activeTitle = localLocale === "ko" ? example.title.ko : example.title.en;
  const copyLabel = localLocale === "ko" ? "TSX 복사" : "Copy TSX";

  return (
    <Card
      title={activeTitle}
      description={example.summary}
      headerActions={
        <div className="giwa-docs-canvas-controls">
          <Badge tone={example.tier === "v0" ? "info" : "neutral"}>{example.tier}</Badge>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setLocalLocale((prev) => (prev === "en" ? "ko" : "en"))}
          >
            {localLocale === "en" ? "한국어 (KO)" : "English (EN)"}
          </Button>
          {!inline ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setLocalAppearance((prev) => (prev === "light" ? "dark" : "light"))}
            >
              {localAppearance === "light"
                ? localLocale === "ko"
                  ? "다크 미리보기"
                  : "Dark preview"
                : localLocale === "ko"
                  ? "라이트 미리보기"
                  : "Light preview"}
            </Button>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            aria-expanded={showCode}
            onClick={() => setShowCode((prev) => !prev)}
          >
            {showCode
              ? localLocale === "ko"
                ? "소스 숨기기"
                : "Hide source"
              : localLocale === "ko"
                ? "소스 보기"
                : "View source"}
          </Button>
          <CopyButton
            text={example.code}
            label={copyLabel}
            ariaLabel={`${copyLabel}: ${activeTitle}`}
            copiedLabel={localLocale === "ko" ? "복사됨" : "Copied"}
            failedLabel={localLocale === "ko" ? "복사 실패" : "Copy failed"}
          />
        </div>
      }
      footer={
        <div className="giwa-docs-canvas-footer">
          <Text textRole="caption" as="span">
            {example.filePath}
          </Text>
          {!inline ? (
            <Link href={`/preview/${example.id}`} external>
              {localLocale === "ko" ? "새 탭에서 미리보기" : "Open standalone preview"}
            </Link>
          ) : null}
        </div>
      }
    >
      <Stack gap="normal">
        {inline ? (
          <GiwaProvider
            appearance={localAppearance}
            locale={localLocale}
            className="giwa-docs-example-inline"
          >
            {renderExampleById(example.id, localLocale)}
          </GiwaProvider>
        ) : (
          <iframe
            ref={iframeRef}
            className="giwa-docs-preview-frame"
            src={`/preview/${example.id}`}
            title={
              localLocale === "ko"
                ? `${example.title.ko} 라이브 미리보기`
                : `${example.title.en} live preview`
            }
            onLoad={syncIframe}
          />
        )}

        {showCode ? (
          <pre className="giwa-docs-code-block">
            <code>{example.code}</code>
          </pre>
        ) : null}
      </Stack>
    </Card>
  );
}
