import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DailyStreakMilestoneModal, { STREAK_MILESTONES, BADGES_DATA } from "./DailyStreakMilestoneModal.jsx";

const renderModal = (props = {}) =>
  render(
    <DailyStreakMilestoneModal isOpen={true} onClose={vi.fn()} onStartPractice={vi.fn()} {...props} />
  );

describe("DailyStreakMilestoneModal", () => {
  // Edge case: closed modal renders nothing
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  // Default 12-day streak status badges and milestone list
  it("renders milestone statuses (Earned, Active Goal, Locked) and progress for default streak", () => {
    renderModal();

    expect(screen.getByText("Streak Journey & Milestones")).toBeInTheDocument();
    expect(screen.getByText("12 Days")).toBeInTheDocument();
    expect(screen.getByText("12 / 14 Days")).toBeInTheDocument();
    expect(screen.getByText("86% complete")).toBeInTheDocument();
    expect(screen.getByText("24 Days")).toBeInTheDocument();

    expect(screen.getAllByText("Earned")).toHaveLength(2);
    expect(screen.getByText("Active Goal")).toBeInTheDocument();
    expect(screen.getAllByText("Locked")).toHaveLength(3);

    STREAK_MILESTONES.forEach((m) => {
      expect(screen.getByText(m.title)).toBeInTheDocument();
    });
  });

  // Next goal calculation and 100% progress cap for streaks above 60 days
  it("computes next milestone target and caps progress at 100% for high streaks", () => {
    const { rerender } = renderModal({ streak: 20 });

    expect(screen.getByText("20 Days")).toBeInTheDocument();
    expect(screen.getByText("20 / 30 Days")).toBeInTheDocument();
    expect(screen.getByText("67% complete")).toBeInTheDocument();
    expect(screen.getByText("24 Days")).toBeInTheDocument();

    rerender(
      <DailyStreakMilestoneModal isOpen={true} onClose={vi.fn()} onStartPractice={vi.fn()} streak={100} />
    );

    expect(screen.getAllByText("100 Days")).toHaveLength(2);
    expect(screen.getByText("100 / 60 Days")).toBeInTheDocument();
    expect(screen.getByText("100% complete")).toBeInTheDocument();
  });

  // Tab switching between Roadmap and Achievements & Badges
  it("switches between Milestone Roadmap and Achievements & Badges tabs", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Achievements & Badges" }));
    expect(screen.queryByText("Milestone Progression Path")).not.toBeInTheDocument();

    BADGES_DATA.forEach((badge) => {
      expect(screen.getByText(badge.title)).toBeInTheDocument();
    });
    expect(screen.getByText("Unlocked Aug 02, 2026")).toBeInTheDocument();
    expect(screen.getByText("12/14 Days (85%)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Milestone Roadmap" }));
    expect(screen.getByText("Milestone Progression Path")).toBeInTheDocument();
  });

  // Practice button and close handlers (card click, Close button, backdrop click)
  it("triggers onClose and onStartPractice when locking in today's practice and handles close actions", () => {
    const onClose = vi.fn();
    const onStartPractice = vi.fn();
    const { container } = renderModal({ onClose, onStartPractice });

    // Clicking inside the modal card should not bubble to the backdrop
    fireEvent.click(screen.getByText("Streak Journey & Milestones"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Lock In Day 13 Drill" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onStartPractice).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);

    // Backdrop div has no ARIA role, so query its class directly
    fireEvent.click(container.querySelector(".milestone-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
