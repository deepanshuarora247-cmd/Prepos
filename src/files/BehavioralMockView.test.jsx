import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import BehavioralMockView from "./BehavioralMockView";

describe("BehavioralMockView", () => {
  it("renders header, banner, and all behavioral mock scenario cards", () => {
    render(<BehavioralMockView onBackToDashboard={vi.fn()} />);

    expect(screen.getByText("Behavioral Mock AI")).toBeInTheDocument();
    expect(screen.getByText("STAR Method Interview Simulator")).toBeInTheDocument();
    expect(screen.getByText("AI Behavioral Mock Practice")).toBeInTheDocument();

    // Check all three scenario titles and category labels
    expect(screen.getByText("Handling Technical Conflict")).toBeInTheDocument();
    expect(screen.getByText("Leadership & Collaboration")).toBeInTheDocument();
    expect(screen.getByText("Production Incident Recovery")).toBeInTheDocument();
    expect(screen.getByText("Ownership & Crisis Management")).toBeInTheDocument();
    expect(screen.getByText("Navigating Tight Deadlines")).toBeInTheDocument();
    expect(screen.getByText("Execution & Prioritization")).toBeInTheDocument();
  });

  it("keeps Start AI Mock Session buttons disabled per implementation and does not enter editor on click", () => {
    render(<BehavioralMockView onBackToDashboard={vi.fn()} />);

    const startButtons = screen.getAllByRole("button", { name: /Start AI Mock Session/i });
    expect(startButtons).toHaveLength(3);
    startButtons.forEach((btn) => expect(btn).toBeDisabled());

    // Clicking a disabled button stays on the scenario cards screen
    fireEvent.click(startButtons[0]);
    expect(screen.queryByPlaceholderText(/Structure your answer/i)).not.toBeInTheDocument();
    expect(screen.getByText("AI Behavioral Mock Practice")).toBeInTheDocument();
  });

  it("calls onBackToDashboard when Dashboard button is clicked", () => {
    const onBackToDashboard = vi.fn();
    render(<BehavioralMockView onBackToDashboard={onBackToDashboard} />);

    fireEvent.click(screen.getByRole("button", { name: /Dashboard/i }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });
});
