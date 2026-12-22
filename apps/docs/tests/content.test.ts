import { describe, expect, it } from "vite-plus/test";
import {
  getAllComponents,
  getAllExamples,
  getAllPatterns,
  getComponentDoc,
  getManifest,
  getPatternDoc,
  renderMarkdownToHtml,
  rewriteDocHref,
} from "../src/lib/content";

describe("docs content loaders", () => {
  it("loads full manifest contract for 61 components, 9 patterns, and 10 lint rules", () => {
    const manifest = getManifest();
    expect(manifest.components).toHaveLength(61);
    expect(manifest.patterns).toHaveLength(9);
    expect(manifest.rules).toHaveLength(10);
  });

  it("loads and renders all 61 component markdown docs without raw .md links or duplicate h1s", () => {
    const components = getAllComponents();
    expect(components).toHaveLength(61);

    for (const component of components) {
      expect(component.docHtml.length, `${component.name} HTML`).toBeGreaterThan(20);
      expect(component.docHtml, `${component.name} links`).not.toMatch(/href="\.?\/[^"]+\.md"/);
      expect(component.docHtml, `${component.name} stripped h1`).not.toMatch(/<h1[\s>]/i);
      expect(getComponentDoc(component.name)?.name).toBe(component.name);
    }

    const buttonDoc = getComponentDoc("Button");
    expect(buttonDoc?.docHtml).toContain('href="/components/IconButton"');
    expect(buttonDoc?.requiredProps).toContain("children");

    const iconButtonDoc = getComponentDoc("IconButton");
    expect(iconButtonDoc?.relatedRules).toContain("giwa/icon-button-label");
    expect(iconButtonDoc?.relatedRules).toContain("giwa/no-raw-todae-primitive");
  });

  it("loads bilingual EN/KO pattern docs and runnable src/examples/*.tsx for all 9 patterns", () => {
    const patterns = getAllPatterns();
    expect(patterns).toHaveLength(9);

    for (const pattern of patterns) {
      expect(pattern.enHtml.length, `${pattern.id} EN HTML`).toBeGreaterThan(40);
      expect(pattern.koHtml.length, `${pattern.id} KO HTML`).toBeGreaterThan(40);
      expect(pattern.enHtml, `${pattern.id} EN no h1`).not.toMatch(/<h[12][\s>]/i);
      expect(pattern.koHtml, `${pattern.id} KO no h1`).not.toMatch(/<h[12][\s>]/i);
      expect(pattern.exampleCode, `${pattern.id} example source`).toContain("@tounsoo/giwa");
      expect(getPatternDoc(pattern.id)?.id).toBe(pattern.id);
    }
  });

  it("loads all 9 standalone runnable example sources without direct @tounsoo/todae imports", () => {
    const examples = getAllExamples();
    expect(examples).toHaveLength(9);
    for (const example of examples) {
      expect(example.code).not.toContain("@tounsoo/todae");
      expect(example.code).toContain("GiwaProvider");
    }
  });

  it("rewrites relative component/pattern links and sanitizes dangerous URLs or raw HTML", () => {
    const html = renderMarkdownToHtml(
      [
        "# Heading One",
        "",
        "## Section Two",
        "",
        "Use [`IconButton`](./IconButton.md), [Forms](../patterns/en/forms-and-validation.md), [External](HTTPS://giwa.omsoo.design), [BadJs](javascript:alert(1)), [BadProto](//evil.example), and <script>alert(1)</script>.",
        "",
        "![Unsafe](javascript:alert(2))",
      ].join("\n"),
      { headingLevelOffset: 1 },
    );

    expect(html).not.toContain("<h1");
    expect(html).toContain("<h3>Section Two</h3>");
    expect(html).toContain('href="/components/IconButton"');
    expect(html).toContain('href="/patterns/forms-and-validation"');
    expect(html).toContain(
      'href="HTTPS://giwa.omsoo.design" target="_blank" rel="noopener noreferrer"',
    );
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("//evil.example");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(rewriteDocHref("data:text/html,foo")).toBeNull();
    expect(rewriteDocHref("/components/Button")).toBe("/components/Button");
  });
});
