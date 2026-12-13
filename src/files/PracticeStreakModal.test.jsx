import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import PracticeStreakModal, { DAILY_PRACTICE_DATA } from "./PracticeStreakModal.jsx";

const renderModal = (props = {}) =>
  render(
    <PracticeStreakModal isOpen={true} onClose={vi.fn()} onStartPractice={vi.fn()} {...props} />
  );

describe("PracticeStreakModal", () => {
  // Edge case: closed modal renders nothing
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  // Overview tab: summary stats, category breakdown, and weekly difficulty counts
  it("renders quick stats, today's practiced allocation, and difficulty breakdown on Overview tab", () => {
    renderModal();

    expect(screen.getByText("Practice Streak & Analytics")).toBeInTheDocument();
    expect(screen.getByText("12 Days Active")).toBeInTheDocument();

    expect(screen.getByText("Questions Today")).toBeInTheDocument();
    expect(screen.getByText("/ 5")).toBeInTheDocument();
    expect(screen.getByText("Time Applied")).toBeInTheDocument();
    expect(screen.getAllByText("1h 45m").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Weekly Problems")).toBeInTheDocument();
    expect(screen.getByText("38")).toBeInTheDocument();
    expect(screen.getByText("Weekly Time")).toBeInTheDocument();
    expect(screen.getByText("11h 20m")).toBeInTheDocument();

    DAILY_PRACTICE_DATA.today.categories.forEach((cat) => {
      expect(screen.getByText(cat.name)).toBeInTheDocument();
    });

    expect(screen.getByText("Easy")).toBeInTheDocument();
    expect(screen.getByText("14 Solved")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toBeInTheDocument();
    expect(screen.getByText("19 Solved")).toBeInTheDocument();
    expect(screen.getByText("Hard")).toBeInTheDocument();
    expect(screen.getByText("5 Solved")).toBeInTheDocument();
  });

  // Tab navigation between today's session and the 7-day log
  it("switches between Today's Session and 7-Day Activity Log tabs", () => {
    const { container } = renderModal();

    fireEvent.click(screen.getByRole("button", { name: "7-Day Activity Log" }));
    expect(screen.getByText("Last 7 Days Time Log")).toBeInTheDocument();
    expect(screen.queryByText("Today's Practiced Allocation")).not.toBeInTheDocument();

    DAILY_PRACTICE_DATA.weekly.days.forEach((day) => {
      expect(screen.getByText(day.day)).toBeInTheDocument();
      expect(screen.getByText(day.date)).toBeInTheDocument();
    });
    // Query CSS class directly to verify only one day row is highlighted as today
    expect(container.querySelectorAll(".streak-log-row.is-today")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Today's Session" }));
    expect(screen.getByText("Today's Practiced Allocation")).toBeInTheDocument();
  });

  // Action buttons and modal close behavior (card click, Close button, backdrop click)
  it("invokes onClose and onStartPractice on Practice Next Question and handles Close actions", () => {
    const onClose = vi.fn();
    const onStartPractice = vi.fn();
    const { container } = renderModal({ onClose, onStartPractice });

    // Clicking inside the modal card should not bubble to the backdrop
    fireEvent.click(screen.getByText("Practice Streak & Analytics"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Practice Next Question" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onStartPractice).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);

    // Backdrop div has no ARIA role, so query its class directly
    fireEvent.click(container.querySelector(".streak-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
