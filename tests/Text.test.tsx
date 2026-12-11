import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import { createRef } from "react";
import { describe, expect, it } from "vite-plus/test";
import { GiwaProvider, Text } from "../src/index";

describe("Text", () => {
  it("renders semantic default tags and classes for every textRole", async () => {
    const { container } = render(
      <GiwaProvider>
        <main>
          <Text textRole="display">Display</Text>
          <Text textRole="headline">Headline</Text>
          <Text textRole="title">Title</Text>
          <Text textRole="body">Body</Text>
          <Text textRole="label">Label</Text>
          <Text textRole="caption">Caption</Text>
        </main>
      </GiwaProvider>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Display" })).toHaveClass(
      "giwa-text--display",
    );
    expect(screen.getByRole("heading", { level: 2, name: "Headline" })).toHaveClass(
      "giwa-text--headline",
    );
    expect(screen.getByRole("heading", { level: 3, name: "Title" })).toHaveClass(
      "giwa-text--title",
    );
    expect(screen.getByText("Body").tagName).toBe("P");
    expect(screen.getByText("Body")).toHaveClass("giwa-text--body");
    expect(screen.getByText("Label").tagName).toBe("SPAN");
    expect(screen.getByText("Caption")).toHaveClass("giwa-text--caption");

    const results = await axe.run(container);
    expect(results.violations).toHaveLength(0);
  });

  it("forwards ref, className, as override, weight override, and native ARIA role without shadowing", () => {
    const ref = createRef<HTMLElement>();
    render(
      <GiwaProvider>
        <Text
          ref={ref}
          textRole="caption"
          as="span"
          weight="bold"
          role="status"
          className="custom-note"
        >
          Saved
        </Text>
      </GiwaProvider>,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Saved");
    expect(status).toHaveClass("giwa-text--caption", "custom-note");
    expect(status).toHaveAttribute("data-giwa-weight-override", "true");
    expect(ref.current).toBe(status);
  });
});
