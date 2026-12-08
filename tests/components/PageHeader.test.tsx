import { render, screen } from "@testing-library/react";
import { Button } from "@tounsoo/todae";
import axe from "axe-core";
import { createRef } from "react";
import { describe, expect, it } from "vite-plus/test";
import { GiwaProvider, PageHeader } from "../../src/index";

describe("PageHeader", () => {
  it("renders breadcrumbs, kicker, heading, description, actions, forwards ref, and passes axe-core", async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <GiwaProvider>
        <PageHeader
          ref={ref}
          kicker="Administration"
          title="Staff members"
          description="Manage booth permissions and schedules."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Staff", current: true },
          ]}
          actions={<Button.Root>Invite member</Button.Root>}
        />
        <main>
          <p>Page body</p>
        </main>
      </GiwaProvider>,
    );

    expect(ref.current?.tagName).toBe("HEADER");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("heading", { level: 1, name: "Staff members" })).toBeInTheDocument();
    expect(screen.getByText("Administration")).toBeInTheDocument();
    expect(screen.getByText("Manage booth permissions and schedules.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Invite member" })).toBeInTheDocument();

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });
});
