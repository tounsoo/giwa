"use client";

import { Stack } from "@tounsoo/giwa";
import type { ReactNode } from "react";

export function DocsPageSection({ children }: { readonly children: ReactNode }) {
  return <Stack gap="section">{children}</Stack>;
}
