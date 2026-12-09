import { describe, expect, it } from "vite-plus/test";
import {
  getAllComponents,
  getAllExamples,
  getAllPatterns,
  getComponentDoc,
  getManifest,
  getPatternDoc,
  renderMarkdownToHtml,
} from "../src/lib/content";

describe("docs content loaders", () => {
  it("loads full manifest contract for 61 components, 9 patterns, and 8 lint rules", () => {
    const manifest = getManifest();
    expect(manifest.components).toHaveLength(61);
    expect(manifest.patterns).toHaveLength(9);
    expect(manifest.rules).toHaveLength(8);
  });

  it("loads and renders all 61 component markdown docs without raw .md internal links", () => {
    const components = getAllComponents();
    expect(components).toHaveLength(61);

    for (const component of components) {
      expect(component.docHtml.length, `${component.name} HTML`).toBeGreaterThan(20);
      expect(component.docHtml, `${component.name} links`).not.toMatch(/href="\.?\/[^"]+\.md"/);
      expect(getComponentDoc(component.name)?.name).toBe(component.name);
    }

    const buttonDoc = getComponentDoc("Button");
    expect(buttonDoc?.docHtml).toContain('href="/components/IconButton"');
  });

  it("loads bilingual EN/KO pattern docs and runnable src/examples/*.tsx for all 9 patterns", () => {
    const patterns = getAllPatterns();
    expect(patterns).toHaveLength(9);

    for (const pattern of patterns) {
      expect(pattern.enHtml.length, `${pattern.id} EN HTML`).toBeGreaterThan(40);
      expect(pattern.koHtml.length, `${pattern.id} KO HTML`).toBeGreaterThan(40);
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

  it("rewrites relative component and pattern markdown links consistently", () => {
    const html = renderMarkdownToHtml(
      "Use [`IconButton`](./IconButton.md) and review [Forms](../patterns/en/forms-and-validation.md).",
    );
    expect(html).toContain('href="/components/IconButton"');
    expect(html).toContain('href="/patterns/forms-and-validation"');
  });
});
