import { resetMatchMedia, setMatchMedia } from "@tounsoo/todae/test-setup";
import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vite-plus/test";

expect.extend(matchers);

function applyDefaultMatchMedia(): void {
  resetMatchMedia();
  // Stub wide viewport and reduced motion so overlay transitions resolve deterministically in jsdom.
  setMatchMedia("(min-width: 48rem)", true);
  setMatchMedia("(min-width: 768px)", true);
  setMatchMedia("(min-width: 640px)", true);
  setMatchMedia("(prefers-reduced-motion: reduce)", true);
}

applyDefaultMatchMedia();

afterEach(() => {
  cleanup();
  applyDefaultMatchMedia();
});

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
}

if (typeof Element !== "undefined" && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}

if (typeof HTMLCanvasElement !== "undefined") {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => null,
  });
}

if (typeof HTMLDialogElement !== "undefined") {
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target;
      const dialog = target instanceof Element ? target.closest("dialog[open]") : null;
      if (dialog) {
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      }
    });
  }
  if (!HTMLDialogElement.prototype.show) {
    HTMLDialogElement.prototype.show = function show() {
      this.setAttribute("open", "");
    };
  }
}
