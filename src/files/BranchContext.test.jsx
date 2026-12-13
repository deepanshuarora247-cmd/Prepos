import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BranchProvider, useBranch } from "./BranchContext.jsx";

// Small test component to read and update the branch context
function BranchConsumer() {
  const { branch, setBranch } = useBranch();
  return (
    <div>
      <span data-testid="branch-value">{branch}</span>
      <button type="button" onClick={() => setBranch("AI")}>Switch to AI</button>
      <button type="button" onClick={() => setBranch("IT")}>Switch to IT</button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <BranchProvider>
      <BranchConsumer />
    </BranchProvider>
  );
}

describe("BranchContext", () => {
  // Default branch should be "CSE" on initial render
  it('provides default branch "CSE" to consumers', () => {
    renderWithProvider();
    expect(screen.getByTestId("branch-value")).toHaveTextContent("CSE");
  });

  // Calling setBranch should update all consumers immediately
  it("updates branch across consumers when setBranch is called", () => {
    renderWithProvider();

    fireEvent.click(screen.getByRole("button", { name: "Switch to AI" }));
    expect(screen.getByTestId("branch-value")).toHaveTextContent("AI");

    fireEvent.click(screen.getByRole("button", { name: "Switch to IT" }));
    expect(screen.getByTestId("branch-value")).toHaveTextContent("IT");
  });

  // Guard against using useBranch outside of BranchProvider
  it("throws an error when useBranch is used outside BranchProvider", () => {
    // Silence expected React error logs during the throw assertion
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => render(<BranchConsumer />)).toThrow(
      "useBranch must be used within a BranchProvider"
    );
  });
});
