import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import PrepPlanSchedulerModal from "./PrepPlanSchedulerModal.jsx";

function renderModal(props = {}) {
  return render(
    <PrepPlanSchedulerModal isOpen={true} onClose={vi.fn()} onStartPractice={vi.fn()} {...props} />
  );
}

describe("PrepPlanSchedulerModal", () => {
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  it("renders default schedule fields and 3-week milestone roadmap when open", () => {
    renderModal();

    expect(screen.getByText("Interview Prep Plan Scheduler")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Meta (Facebook)")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Senior Fullstack Engineer")).toBeInTheDocument();
    expect(screen.getByText("2.5 Hours / Day")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Evening (7:00 PM - 9:30 PM)")).toBeInTheDocument();
    expect(screen.getByText("Week 1: Core DSA Patterns")).toBeInTheDocument();
    expect(screen.getByText("Week 2: High-Scale System Design")).toBeInTheDocument();
    expect(screen.getByText("Week 3: STAR Behavioral Mocks")).toBeInTheDocument();
    expect(screen.getByText("Next Session: Today @ 7:00 PM")).toBeInTheDocument();
  });

  it("updates target company, role, practice slot, and intensity hours", () => {
    renderModal();

    // Update the three dropdown selects (company, role, time slot)
    const [companySelect, roleSelect, slotSelect] = screen.getAllByRole("combobox");
    fireEvent.change(companySelect, { target: { value: "Google" } });
    fireEvent.change(roleSelect, { target: { value: "System Architect" } });
    fireEvent.change(slotSelect, { target: { value: "Morning (8:00 AM - 10:30 AM)" } });

    expect(companySelect.value).toBe("Google");
    expect(roleSelect.value).toBe("System Architect");
    expect(slotSelect.value).toBe("Morning (8:00 AM - 10:30 AM)");

    // Switch daily study intensity presets
    const casualBtn = screen.getByRole("button", { name: /Casual/ });
    fireEvent.click(casualBtn);
    expect(screen.getByText("1 Hours / Day")).toBeInTheDocument();
    expect(casualBtn).toHaveClass("active");

    const intensiveBtn = screen.getByRole("button", { name: /Intensive/ });
    fireEvent.click(intensiveBtn);
    expect(screen.getByText("4 Hours / Day")).toBeInTheDocument();
    expect(intensiveBtn).toHaveClass("active");
  });

  it("toggles the daily reminder checkbox", () => {
    renderModal();

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();

    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it("switches footer to synced state on Save Schedule and calls onClose after 1200ms", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    renderModal({ onClose });

    fireEvent.click(screen.getByRole("button", { name: "Save Schedule" }));

    expect(screen.getByText("Schedule Saved!")).toBeInTheDocument();
    expect(screen.queryByText("Next Session: Today @ 7:00 PM")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    // Auto-closes after the 1.2s confirmation delay
    act(() => vi.advanceTimersByTime(1200));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose and onStartPractice when clicking Start Today's Drills", () => {
    const onClose = vi.fn();
    const onStartPractice = vi.fn();
    renderModal({ onClose, onStartPractice });
    fireEvent.click(screen.getByRole("button", { name: "Start Today's Drills" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onStartPractice).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking the close button", () => {
    const onClose = vi.fn();
    const { container } = renderModal({ onClose });
    // Icon-only close button has no text or aria-label, so query by CSS class
    fireEvent.click(container.querySelector(".plan-modal-close-btn"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
