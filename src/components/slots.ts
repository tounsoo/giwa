import type { ReactNode } from "react";

export function hasSlotContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && typeof node !== "boolean";
}
