"use client";

import { Button } from "@tounsoo/giwa";
import { useEffect, useId, useRef, useState } from "react";

export interface CopyButtonProps {
  readonly text: string;
  readonly label?: string;
  readonly ariaLabel?: string;
  readonly copiedLabel?: string;
  readonly failedLabel?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  ariaLabel = "Copy snippet",
  copiedLabel = "Copied",
  failedLabel = "Copy failed",
}: CopyButtonProps) {
  const statusId = useId();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef("");
  const [statusMessage, setStatusMessage] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function announce(ok: boolean) {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    const base = ok ? copiedLabel : failedLabel;
    // Append a trailing no-break space when repeating the same announcement so VoiceOver re-speaks it.
    const next = base === lastAnnouncementRef.current ? `${base}\u00A0` : base;
    lastAnnouncementRef.current = next;
    setCopyState(ok ? "copied" : "failed");
    setStatusMessage("");
    queueMicrotask(() => {
      setStatusMessage(next);
    });
    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMessage("");
    }, 2000);
  }

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      announce(true);
    } catch {
      announce(false);
    }
  }

  const normalizedAriaLabel = ariaLabel?.trim() || undefined;

  return (
    <span className="giwa-docs-copy">
      <Button
        type="button"
        variant="secondary"
        aria-label={normalizedAriaLabel}
        aria-describedby={statusMessage ? statusId : undefined}
        data-copied={copyState === "copied" ? "" : undefined}
        data-failed={copyState === "failed" ? "" : undefined}
        onClick={() => {
          void handleCopy();
        }}
      >
        {copyState === "copied" ? copiedLabel : copyState === "failed" ? failedLabel : label}
      </Button>
      <span id={statusId} className="giwa-docs-copy__status" role="status">
        {statusMessage}
      </span>
    </span>
  );
}
