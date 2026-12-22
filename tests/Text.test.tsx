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

    const display = screen.getByRole("heading", { level: 1, name: "Display" });
    expect(display).toHaveClass("giwa-text--display");
    expect(display).toHaveAttribute("data-variant", "display");

    const headline = screen.getByRole("heading", { level: 2, name: "Headline" });
    expect(headline).toHaveClass("giwa-text--headline");
    expect(headline).toHaveAttribute("data-variant", "headline");

    const title = screen.getByRole("heading", { level: 3, name: "Title" });
    expect(title).toHaveClass("giwa-text--title");
    expect(title).toHaveAttribute("data-variant", "title");

    const body = screen.getByText("Body");
    expect(body.tagName).toBe("P");
    expect(body).toHaveClass("giwa-text--body");
    expect(body).toHaveAttribute("data-variant", "body");

    const label = screen.getByText("Label");
    expect(label.tagName).toBe("SPAN");
    expect(label).toHaveAttribute("data-variant", "label");

    const caption = screen.getByText("Caption");
    expect(caption).toHaveClass("giwa-text--caption");
    expect(caption).toHaveAttribute("data-variant", "caption");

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
