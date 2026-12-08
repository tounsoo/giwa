import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { resetDeprecationWarnings, resolveDeprecatedProp, warnDeprecatedOnce } from "../src/index";

describe("deprecation shims", () => {
  const originalNodeEnv = process.env["NODE_ENV"];

  afterEach(() => {
    process.env["NODE_ENV"] = originalNodeEnv;
    resetDeprecationWarnings();
    vi.restoreAllMocks();
  });

  it("emits each deprecation warning once until reset and suppresses in production", () => {
    process.env["NODE_ENV"] = "development";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    warnDeprecatedOnce("empty.actions", "Use action instead of actions.");
    warnDeprecatedOnce("empty.actions", "Use action instead of actions.");
    expect(warnSpy).toHaveBeenCalledTimes(1);

    resetDeprecationWarnings();
    warnDeprecatedOnce("empty.actions", "Use action instead of actions.");
    expect(warnSpy).toHaveBeenCalledTimes(2);

    process.env["NODE_ENV"] = "production";
    resetDeprecationWarnings();
    warnDeprecatedOnce("prod.test", "Should stay quiet.");
    expect(warnSpy).toHaveBeenCalledTimes(2);
  });

  it("resolves replacement prop with newValue precedence while warning on oldValue", () => {
    process.env["NODE_ENV"] = "development";
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const fallbackValue = resolveDeprecatedProp({
      component: "ConfirmDialog",
      oldProp: "tone",
      newProp: "confirmTone",
      oldValue: "critical",
      newValue: undefined,
    });
    expect(fallbackValue).toBe("critical");
    expect(warnSpy).toHaveBeenCalledTimes(1);

    const preferredValue = resolveDeprecatedProp({
      component: "ConfirmDialog",
      oldProp: "tone",
      newProp: "confirmTone",
      oldValue: "primary",
      newValue: "critical",
    });
    expect(preferredValue).toBe("critical");
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
