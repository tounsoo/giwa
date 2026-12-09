import type { ReactNode } from "react";
import { DocsShell } from "../../components/DocsShell";

export default function SiteLayout({ children }: { readonly children: ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
