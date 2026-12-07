import { afterAll, afterEach, beforeAll } from "vitest";
import { config } from "@vue/test-utils";
import { Notify, Quasar } from "quasar";
import { server } from "./server";

import.meta.env.VITE_API_URL = "http://localhost:8000";

config.global.plugins.push([Quasar, { plugins: { Notify } }]);

function installBrowserShims(): void {
  if (!("orientation" in window.screen)) {
    Object.defineProperty(window.screen, "orientation", {
      configurable: true,
      value: {
        type: "landscape-primary",
        angle: 0,
        addEventListener: (): void => {},
        removeEventListener: (): void => {},
      },
    });
  }
  if (window.ResizeObserver === undefined) {
    Object.defineProperty(window, "ResizeObserver", {
      configurable: true,
      value: class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      },
    });
  }
  // jsdom has no Web Animations API; settle Quasar slide transitions on the next tick.
  if (!("animate" in Element.prototype)) {
    Object.defineProperty(Element.prototype, "animate", {
      configurable: true,
      value: function (this: Element) {
        const animation = {
          effect: { target: this },
          finished: Promise.resolve(),
          onfinish: null as (() => void) | null,
          cancel: (): void => {},
          reverse: (): void => {},
        };
        queueMicrotask(() => animation.onfinish?.());
        return animation;
      },
    });
  }
}

installBrowserShims();

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
