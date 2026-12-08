import type { ReactNode } from "react";

export function hasSlotContent(node: ReactNode): boolean {
  if (typeof node === "string") {
    return node.trim().length > 0;
  }
  return node !== undefined && node !== null && typeof node !== "boolean";
}
