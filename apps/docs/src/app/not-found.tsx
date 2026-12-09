"use client";

import { EmptyState, Link, PageHeader, Stack } from "@tounsoo/giwa";
import NextLink from "next/link";
import { DocsShell } from "../components/DocsShell";

export default function NotFoundPage() {
  return (
    <DocsShell>
      <Stack gap="section">
        <PageHeader
          headingLevel="h1"
          kicker="404"
          title="Page not found"
          description="The requested Giwa documentation page, component reference, or example preview could not be found."
        />
        <EmptyState
          titleAs="h2"
          title="Nothing matched this route"
          description="Use the sidebar navigation or return to the overview page to browse components, patterns, and examples."
          action={
            <Link href="/" render={(props) => <NextLink {...props} href="/" />}>
              Back to Giwa Overview
            </Link>
          }
        />
      </Stack>
    </DocsShell>
  );
}
