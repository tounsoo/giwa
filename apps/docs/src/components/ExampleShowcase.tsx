"use client";

import { Button, Stack, type GiwaLocale } from "@tounsoo/giwa";
import { useState } from "react";
import type { ExampleEntry } from "../lib/exampleRegistry";
import { useDocs } from "./DocsShell";
import { ExampleCanvas } from "./ExampleCanvas";

export interface ExampleShowcaseProps {
  readonly examples: readonly ExampleEntry[];
  readonly locale?: GiwaLocale;
  readonly appearance?: "light" | "dark";
  readonly inline?: boolean;
}

export function ExampleShowcase({
  examples,
  locale,
  appearance,
  inline = false,
}: ExampleShowcaseProps) {
  const docs = useDocs();
  const activeLocale = locale ?? docs.locale;
  const activeAppearance = appearance ?? docs.resolvedAppearance;
  const [selectedId, setSelectedId] = useState(examples[0]?.id ?? "forms-and-validation");

  const activeExample = examples.find((item) => item.id === selectedId) ?? examples[0];
  if (!activeExample) return null;

  return (
    <Stack gap="section">
      <div
        className="giwa-docs-category-bar"
        role="group"
        aria-label={activeLocale === "ko" ? "예제 선택" : "Select canonical example"}
      >
        {examples.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={item.id === activeExample.id ? "primary" : "secondary"}
            aria-pressed={item.id === activeExample.id}
            onClick={() => setSelectedId(item.id)}
          >
            {activeLocale === "ko" ? item.title.ko : item.title.en}
          </Button>
        ))}
      </div>

      <ExampleCanvas
        key={activeExample.id}
        example={activeExample}
        locale={activeLocale}
        appearance={activeAppearance}
        inline={inline}
      />
    </Stack>
  );
}
