import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { apcaContrast, buildCompanyTokens, oklchToSrgb } from "@tounsoo/todae/tokens-builder";
import { describe, expect, it } from "vite-plus/test";
import { apcaContrastForOklch } from "../apps/docs/src/lib/apca";
import {
  buildDtcgResolverFiles,
  DEFAULT_PLAYGROUND_STATE,
  PLAYGROUND_PRESETS,
} from "../apps/docs/src/lib/playgroundTokens";

describe("docs Theme Playground parity against @tounsoo/todae/tokens-builder", () => {
  it("matches todae-tokens APCA contrast calculations within 0.2 Lc across light and dark accents", () => {
    for (const preset of PLAYGROUND_PRESETS) {
      const resolverFiles = buildDtcgResolverFiles({
        ...DEFAULT_PLAYGROUND_STATE,
        presetId: preset.id,
        accentHue: preset.accentHue,
        accentChroma: preset.accentChroma,
        fontPreset: preset.fontPreset,
      });

      const lightAccent = resolverFiles.brand.color.giwa["600"].$value;
      const white = { colorSpace: "oklch", components: [1, 0, 0] } as const;
      const ours = apcaContrastForOklch(white, lightAccent);
      const upstream = Math.abs(
        apcaContrast(
          oklchToSrgb({
            l: white.components[0],
            c: white.components[1],
            h: white.components[2],
          }),
          oklchToSrgb({
            l: lightAccent.components[0],
            c: lightAccent.components[1],
            h: lightAccent.components[2],
          }),
        ),
      );
      expect(Math.abs(ours - upstream), `${preset.id} light Lc parity`).toBeLessThan(0.2);

      const darkAccent = resolverFiles.brand.color.giwa["200"].$value;
      const gray950 = { colorSpace: "oklch", components: [0.145, 0.004, 260] } as const;
      const oursDark = apcaContrastForOklch(gray950, darkAccent);
      const upstreamDark = Math.abs(
        apcaContrast(
          oklchToSrgb({
            l: gray950.components[0],
            c: gray950.components[1],
            h: gray950.components[2],
          }),
          oklchToSrgb({
            l: darkAccent.components[0],
            c: darkAccent.components[1],
            h: darkAccent.components[2],
          }),
        ),
      );
      expect(Math.abs(oursDark - upstreamDark), `${preset.id} dark Lc parity`).toBeLessThan(0.2);
    }
  });

  it("compiles exported DTCG 2025.10 resolver files cleanly through buildCompanyTokens", async () => {
    const tmp = mkdtempSync(join(tmpdir(), "giwa-playground-dtcg-"));
    try {
      const files = buildDtcgResolverFiles({
        ...DEFAULT_PLAYGROUND_STATE,
        presetId: "celadon-jade",
        accentHue: 168,
        accentChroma: 0.11,
      });

      mkdirSync(join(tmp, "appearance"), { recursive: true });
      writeFileSync(join(tmp, "giwa.brand.json"), JSON.stringify(files.brand, null, 2));
      writeFileSync(join(tmp, "giwa.brand-roles.json"), JSON.stringify(files.brandRoles, null, 2));
      writeFileSync(join(tmp, "giwa.layout.json"), JSON.stringify(files.layout, null, 2));
      writeFileSync(join(tmp, "giwa.type.json"), JSON.stringify(files.type, null, 2));
      writeFileSync(join(tmp, "appearance/light.json"), JSON.stringify(files.light, null, 2));
      writeFileSync(join(tmp, "appearance/dark.json"), JSON.stringify(files.dark, null, 2));
      writeFileSync(join(tmp, "resolver.json"), JSON.stringify(files.resolver, null, 2));

      const result = await buildCompanyTokens({ resolver: join(tmp, "resolver.json") });
      expect(result.css).toContain("--todae-color-giwa-600");
      expect(result.css).toContain("168");
      expect(result.json).toContain("giwa.brand.accent");
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
