import { describe, expect, it } from "vite-plus/test";
import { GIWA_VERSION, TODAE_PINNED_VERSION } from "../src/index";

describe("@tounsoo/giwa P0 scaffold", () => {
  it("exports package version and pinned Foundation version constants", () => {
    expect(GIWA_VERSION).toBe("0.0.1");
    expect(TODAE_PINNED_VERSION).toBe("0.13.0");
  });
});
