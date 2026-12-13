import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock react-dom/client so importing main.jsx does not mount to a real browser root
const mockRender = vi.fn();
const mockCreateRoot = vi.fn(() => ({ render: mockRender }));

vi.mock("react-dom/client", () => ({
  default: { createRoot: mockCreateRoot },
  createRoot: mockCreateRoot,
}));

describe("main.jsx", () => {
  let rootEl;

  beforeEach(() => {
    vi.resetModules(); // Re-run main.jsx top-level code cleanly for each test
    mockRender.mockClear();
    mockCreateRoot.mockClear();
    rootEl = document.createElement("div");
    rootEl.id = "root";
    document.body.appendChild(rootEl);
  });

  afterEach(() => {
    rootEl?.remove();
  });

  it("creates root on #root and mounts InterviewPrepDashboard inside BranchProvider without crashing", async () => {
    await import("./main.jsx");

    expect(mockCreateRoot).toHaveBeenCalledTimes(1);
    expect(mockCreateRoot).toHaveBeenCalledWith(rootEl);
    expect(mockRender).toHaveBeenCalledTimes(1);

    // Render the JSX passed to root.render() to verify BranchProvider + Dashboard mount cleanly
    const renderedTree = mockRender.mock.calls[0][0];
    expect(renderedTree).toBeTruthy();
    render(renderedTree);
    expect(screen.getAllByText("PrepOS").length).toBeGreaterThan(0);
    expect(screen.getByText(/• CSE Track/)).toBeInTheDocument();
  });
});
