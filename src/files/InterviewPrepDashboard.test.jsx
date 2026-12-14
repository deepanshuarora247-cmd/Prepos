import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import InterviewPrepDashboard from "./InterviewPrepDashboard.jsx";
import { BranchProvider } from "./BranchContext.jsx";

// Wrap dashboard in BranchProvider since it reads and updates the selected branch
function renderDashboard() {
  return render(
    <BranchProvider>
      <InterviewPrepDashboard />
    </BranchProvider>
  );
}

describe("InterviewPrepDashboard", () => {
  // Verify initial dashboard layout and widgets
  it("renders dashboard modules, readiness score, agenda, and branch track", async () => {
    renderDashboard();

    expect(screen.getAllByText("PrepOS").length).toBeGreaterThan(0);
    expect(screen.getByText(/• CSE Track/)).toBeInTheDocument();
    expect(screen.getByText("Ready to sharpen up, Deepanshu?")).toBeInTheDocument();

    // Prep modules
    expect(screen.getByText("DSA Sandbox & Practice")).toBeInTheDocument();
    expect(screen.getByText("System Design Studio")).toBeInTheDocument();
    expect(screen.getByText("Behavioral Mock AI")).toBeInTheDocument();
    expect(screen.getByText("Resume Grader & ATS")).toBeInTheDocument();

    // Readiness score widget
    expect(screen.getByText("Readiness score")).toBeInTheDocument();
    expect(screen.getByText("78")).toBeInTheDocument();
    expect(screen.getByText("Up 6 pts since last week")).toBeInTheDocument();

    // Agenda & Question of the day
    expect(screen.getByText("3 items")).toBeInTheDocument();
    expect(screen.getByText("Question of the day")).toBeInTheDocument();

    // Coding Problems Feed section
    expect(screen.getByText("Coding Problems Feed")).toBeInTheDocument();
    expect(await screen.findByText("Failed to load problems.")).toBeInTheDocument();
  });

  // Search bar filtering, empty state, clearing, and navigating to other views
  it("filters website search results, clears search, and navigates to views and back", async () => {
    const { container } = renderDashboard();

    const searchInput = screen.getByPlaceholderText("Search courses, practice, roadmap...");
    fireEvent.change(searchInput, { target: { value: "nonexistent-xyz" } });
    expect(screen.getByText('No results found for "nonexistent-xyz"')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Clear search"));
    expect(searchInput).toHaveValue("");
    expect(screen.queryByText(/No results found/)).not.toBeInTheDocument();

    // Scope to search popover because nav dropdowns also contain matching labels
    fireEvent.change(searchInput, { target: { value: "5-Step Sliding Window" } });
    fireEvent.click(within(container.querySelector(".search-results-popover")).getByText("5-Step Sliding Window Pattern"));
    expect(
      await screen.findByRole("heading", { level: 1, name: "The Ultimate 5-Step Sliding Window Pattern Guide" })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Prep modules")).toBeInTheDocument();

    // Navigate to CoursesView via search and return
    fireEvent.change(screen.getByPlaceholderText("Search courses, practice, roadmap..."), {
      target: { value: "System Design Patterns" },
    });
    fireEvent.click(within(container.querySelector(".search-results-popover")).getByText("System Design Patterns"));
    expect(await screen.findByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.queryByText("Prep modules")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Prep modules")).toBeInTheDocument();
  });

  // Hover branch selector and switch from CSE to AI
  it("switches branch via BranchDropdown and updates UI across dashboard", () => {
    const { container } = renderDashboard();

    // Dropdown trigger is a hoverable div (no button role), so target the wrapper directly
    fireEvent.mouseEnter(container.querySelector(".branch-dropdown-wrapper"));
    fireEvent.click(within(container.querySelector(".branch-dropdown-menu")).getByText("AI"));

    expect(screen.getByText(/• AI Track/)).toBeInTheDocument();
    expect(screen.getAllByText("Selected: AI").length).toBeGreaterThan(0);
  });

  // Open and dismiss top-bar Notification and Profile popovers
  it("opens and closes Notification and Profile popovers", () => {
    renderDashboard();

    fireEvent.click(screen.getByTitle("Notifications"));
    expect(screen.getByText("No notifications yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("No notifications yet")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Deepanshu Arora (Meta Candidate)"));
    expect(screen.getByText("Deepanshu Arora")).toBeInTheDocument();
    expect(screen.getByText("Senior Full-Stack Engineer")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Full Profile" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("button", { name: "Edit Full Profile" })).not.toBeInTheDocument();
  });

  // Toggle agenda completion and create a new event via the Add Event modal
  it("toggles agenda item completion and adds a new agenda event via modal", async () => {
    const { container } = renderDashboard();

    const firstAgendaTitle = screen.getByText("Mock Technical — Backend");
    expect(firstAgendaTitle).not.toHaveClass("done");

    fireEvent.click(screen.getAllByTitle("Mark as completed")[0]);
    expect(firstAgendaTitle).toHaveClass("done");
    expect(screen.getByTitle("Mark as pending")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("prepos_agenda_items_v1"))[0].done).toBe(true);

    // Open Add Event modal and scope queries inside the modal card
    fireEvent.click(screen.getByRole("button", { name: "Add Event" }));
    expect(await screen.findByText("Add New Event")).toBeInTheDocument();
    const modal = within(container.querySelector(".agenda-modal-card"));

    // Submitting empty form shows validation error
    fireEvent.click(modal.getByRole("button", { name: "Add Event" }));
    expect(screen.getByText("Please fill in all fields and select an event type")).toBeInTheDocument();

    // Fill out event form and submit
    fireEvent.change(modal.getByPlaceholderText("e.g., Mock Interview"), {
      target: { value: "Distributed Systems Sync" },
    });
    fireEvent.change(modal.getByPlaceholderText("e.g., John Doe"), {
      target: { value: "Maya Lin" },
    });
    // Date input has no accessible label or placeholder, so query by its name attribute
    fireEvent.change(container.querySelector('.agenda-modal-card input[name="date"]'), {
      target: { value: "2026-12-20" },
    });
    fireEvent.change(modal.getByPlaceholderText("e.g., 2:00 PM"), {
      target: { value: "5:00 PM" },
    });

    fireEvent.click(modal.getByRole("button", { name: "Select" }));
    fireEvent.click(modal.getByRole("button", { name: "Behavioral" }));
    fireEvent.click(modal.getByRole("button", { name: "Add Event" }));

    expect(screen.queryByText("Add New Event")).not.toBeInTheDocument();
    expect(screen.getByText("Distributed Systems Sync")).toBeInTheDocument();
    expect(screen.getByText("4 items")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("prepos_agenda_items_v1"))).toHaveLength(4);
  });

  // Launch Question of the Day in DSA Sandbox and navigate back
  it("opens DSA Sandbox from Question of the day and returns back to dashboard", async () => {
    renderDashboard();

    fireEvent.click(screen.getByRole("button", { name: "Solve now" }));
    expect(await screen.findByText("DSA Sandbox")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Longest Substring Without Repeating Characters" })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Ready to sharpen up, Deepanshu?")).toBeInTheDocument();
  });
});
