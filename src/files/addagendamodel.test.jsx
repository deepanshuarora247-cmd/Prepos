import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import AddAgendaModal from "./addagendamodel";

const renderModal = (props = {}) =>
  render(<AddAgendaModal isOpen={true} onClose={vi.fn()} onAddEvent={vi.fn()} {...props} />);

describe("AddAgendaModal", () => {
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
    expect(screen.queryByText("Add New Event")).not.toBeInTheDocument();
  });

  it("renders all form fields, event type selector, and action buttons when open", () => {
    renderModal();

    expect(screen.getByText("Add New Event")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g., Mock Interview")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g., John Doe")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g., 2:00 PM")).toBeInTheDocument();
    expect(screen.getByText("Date")).toBeInTheDocument();
    expect(screen.getByText("Event Type")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Select" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Event" })).toBeInTheDocument();
  });

  it("shows validation error when fields or event type are missing and clears it on edit", () => {
    const onAddEvent = vi.fn();
    renderModal({ onAddEvent });

    fireEvent.click(screen.getByRole("button", { name: "Add Event" }));
    expect(screen.getByText("Please fill in all fields and select an event type")).toBeInTheDocument();
    expect(onAddEvent).not.toHaveBeenCalled();

    // Typing into a field clears the validation error
    fireEvent.change(screen.getByPlaceholderText("e.g., Mock Interview"), {
      target: { value: "System Prep" },
    });
    expect(
      screen.queryByText("Please fill in all fields and select an event type")
    ).not.toBeInTheDocument();
  });

  it("shows validation error when all text/date inputs are filled but Event Type is still Select", () => {
    const onAddEvent = vi.fn();
    const { container } = renderModal({ onAddEvent });

    fireEvent.change(screen.getByPlaceholderText("e.g., Mock Interview"), {
      target: { value: "DSA Mock" },
    });
    fireEvent.change(screen.getByPlaceholderText("e.g., John Doe"), {
      target: { value: "Jane" },
    });
    // Date input has no placeholder or linked label, so query by name attribute
    fireEvent.change(container.querySelector('input[name="date"]'), {
      target: { value: "2026-05-10" },
    });
    fireEvent.change(screen.getByPlaceholderText("e.g., 2:00 PM"), {
      target: { value: "3:00 PM" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Add Event" }));
    expect(screen.getByText("Please fill in all fields and select an event type")).toBeInTheDocument();
    expect(onAddEvent).not.toHaveBeenCalled();
  });

  it("selects an event type from the dropdown", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    for (const label of ["Technical", "Career", "System Design", "Behavioral", "Practice", "Aptitude"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }

    // Selecting an option closes the dropdown and updates the trigger label
    fireEvent.click(screen.getByRole("button", { name: "System Design" }));
    expect(screen.getByRole("button", { name: "System Design" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Behavioral" })).not.toBeInTheDocument();
  });

  it("submits valid form with expected payload and resets form fields", () => {
    const onAddEvent = vi.fn();
    const { container } = renderModal({ onAddEvent });

    const titleInput = screen.getByPlaceholderText("e.g., Mock Interview");
    const withInput = screen.getByPlaceholderText("e.g., John Doe");
    // Date input has no placeholder or linked label, so query by name attribute
    const dateInput = container.querySelector('input[name="date"]');
    const timeInput = screen.getByPlaceholderText("e.g., 2:00 PM");

    fireEvent.change(titleInput, { target: { value: "Architecture Deep Dive" } });
    fireEvent.change(withInput, { target: { value: "Alex" } });
    fireEvent.change(dateInput, { target: { value: "2026-06-15" } });
    fireEvent.change(timeInput, { target: { value: "4:30 PM" } });

    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    fireEvent.click(screen.getByRole("button", { name: "Technical" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Event" }));

    expect(onAddEvent).toHaveBeenCalledTimes(1);
    expect(onAddEvent).toHaveBeenCalledWith({
      id: expect.stringMatching(/^event-\d+$/),
      title: "Architecture Deep Dive",
      withWho: "Alex",
      date: "2026-06-15",
      time: "4:30 PM",
      type: "Technical",
      typeColor: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
      avatarColor: "bg-indigo-500",
    });

    // Form resets after successful submit
    expect(titleInput).toHaveValue("");
    expect(withInput).toHaveValue("");
    expect(dateInput).toHaveValue("");
    expect(timeInput).toHaveValue("");
    expect(screen.getByRole("button", { name: "Select" })).toBeInTheDocument();
  });

  it("calls onClose on Cancel, header close button, and backdrop click without closing on card click", () => {
    const onClose = vi.fn();
    const { container } = renderModal({ onClose });

    // Card, icon-only close button, and backdrop lack accessible text
    fireEvent.click(container.querySelector(".agenda-modal-card"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(container.querySelector(".agenda-modal-close-btn"));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(container.querySelector(".agenda-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
