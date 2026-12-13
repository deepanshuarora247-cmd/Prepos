import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// Ensure clean DOM, storage, and mocks between tests
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Network mocked in test")))
  );
  window.scrollTo = vi.fn();
  window.confirm = vi.fn(() => true);
  window.alert = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();

  if (!navigator.clipboard) {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn(() => Promise.resolve()) },
      configurable: true,
    });
  } else {
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(() => Promise.resolve());
  }

  if (typeof HTMLMediaElement !== "undefined") {
    HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
    HTMLMediaElement.prototype.pause = vi.fn();
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
