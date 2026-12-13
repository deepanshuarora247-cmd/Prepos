import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import ProfileModal, { DEFAULT_PROFILE } from "./ProfileModal.jsx";

function renderModal(props = {}) {
  return render(
    <ProfileModal isOpen={true} onClose={vi.fn()} profile={DEFAULT_PROFILE} onUpdateProfile={vi.fn()} {...props} />
  );
}

describe("ProfileModal", () => {
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  it("renders candidate hero details synced with profile prop", () => {
    renderModal({
      profile: {
        ...DEFAULT_PROFILE,
        name: "Rakshit Sharma",
        headline: "Staff Frontend Engineer",
        targetCompany: "Google",
        targetLevel: "L6 - Staff Engineer",
        streakDays: 21,
        readinessScore: 91
      }
    });

    expect(screen.getByText("Candidate Profile")).toBeInTheDocument();
    expect(screen.getByText("RS")).toBeInTheDocument();
    expect(screen.getByText("Rakshit Sharma")).toBeInTheDocument();
    expect(screen.getByText("Google Candidate")).toBeInTheDocument();
    expect(screen.getByText("Staff Frontend Engineer")).toBeInTheDocument();
    expect(screen.getByText("L6 - Staff Engineer", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("21d Streak", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Readiness 91%", { exact: false })).toBeInTheDocument();
  });

  it("edits fields in Details & Bio tab and reflects changes in hero card", () => {
    renderModal();

    const nameInput = screen.getByPlaceholderText("e.g. Rakshit Sharma");
    const headlineInput = screen.getByPlaceholderText("e.g. Senior Frontend / Full-Stack Engineer");
    const bioInput = screen.getByPlaceholderText("Share a short bio summarizing your key strengths and focus areas...");
    const githubInput = screen.getByPlaceholderText("github.com/username");
    const linkedinInput = screen.getByPlaceholderText("linkedin.com/in/username");

    fireEvent.change(nameInput, { target: { value: "Ada Lovelace" } });
    fireEvent.change(headlineInput, { target: { value: "Principal Architect" } });
    fireEvent.change(bioInput, { target: { value: "Updated engineering bio" } });
    fireEvent.change(githubInput, { target: { value: "github.com/ada" } });
    fireEvent.change(linkedinInput, { target: { value: "linkedin.com/in/ada" } });

    // Initials and hero card update live while typing
    expect(screen.getByText("AL")).toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("Principal Architect")).toBeInTheDocument();
    expect(bioInput.value).toBe("Updated engineering bio");
    expect(githubInput.value).toBe("github.com/ada");
    expect(linkedinInput.value).toBe("linkedin.com/in/ada");
  });

  it("switches to Target Goals tab and updates target company and seniority level", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Target Goals" }));

    expect(screen.getByText("Current Performance Metrics")).toBeInTheDocument();
    expect(screen.getByText("14 Days")).toBeInTheDocument();
    expect(screen.getByText("142")).toBeInTheDocument();
    expect(screen.getByText("#42")).toBeInTheDocument();
    expect(screen.getByText("84%")).toBeInTheDocument();

    const [companySelect, levelSelect] = screen.getAllByRole("combobox");
    fireEvent.change(companySelect, { target: { value: "OpenAI" } });
    fireEvent.change(levelSelect, { target: { value: "L6 - Staff Engineer" } });

    expect(screen.getByText("OpenAI Candidate")).toBeInTheDocument();
    expect(screen.getByText("🎯 L6 - Staff Engineer")).toBeInTheDocument();
  });

  it("switches to Skills & Style tab, changes avatar gradient, and manages skills with duplicate/empty guard", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Skills & Style" }));

    // Select a new avatar gradient theme
    const neonBtn = screen.getByTitle("Neon Cyan");
    fireEvent.click(neonBtn);
    expect(neonBtn).toHaveClass("selected");
    expect(screen.getByText("DA").style.background).toContain("linear-gradient");

    const skillInput = screen.getByPlaceholderText("Add a new skill (e.g. Distributed Caching, Redis, Graphs)...");
    const addBtn = screen.getByRole("button", { name: "Add" });

    // Ignore empty/whitespace skill input
    fireEvent.change(skillInput, { target: { value: "   " } });
    fireEvent.click(addBtn);
    expect(screen.getAllByTitle("Remove skill")).toHaveLength(DEFAULT_PROFILE.skills.length);

    // Ignore duplicate skill names
    fireEvent.change(skillInput, { target: { value: "React 18" } });
    fireEvent.click(addBtn);
    expect(screen.getAllByTitle("Remove skill")).toHaveLength(DEFAULT_PROFILE.skills.length);

    // Add a new unique skill and clear the input
    fireEvent.change(skillInput, { target: { value: "GraphQL" } });
    fireEvent.click(addBtn);
    expect(screen.getByText("GraphQL")).toBeInTheDocument();
    expect(skillInput.value).toBe("");

    // Remove the first skill
    fireEvent.click(screen.getAllByTitle("Remove skill")[0]);
    expect(screen.queryByText("React 18")).not.toBeInTheDocument();
  });

  it("switches to Achievements tab and renders unlocked badges", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Achievements" }));

    expect(screen.getByText("Unlocked Prep Badges & Trophies")).toBeInTheDocument();
    expect(screen.getByText("14-Day Streak")).toBeInTheDocument();
    expect(screen.getByText("DP Master")).toBeInTheDocument();
    expect(screen.getByText("Architect L5")).toBeInTheDocument();
    expect(screen.getByText("STAR Storyteller")).toBeInTheDocument();
    expect(screen.getByText("ATS 90+ Score")).toBeInTheDocument();
    expect(screen.getByText("Quick Solver")).toBeInTheDocument();
  });

  it("calls onUpdateProfile, shows saved toast, and closes after 800ms on Save Profile", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const onUpdateProfile = vi.fn();
    renderModal({ onClose, onUpdateProfile });

    fireEvent.change(screen.getByPlaceholderText("e.g. Rakshit Sharma"), { target: { value: "Updated Candidate" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Profile" }));

    expect(onUpdateProfile).toHaveBeenCalledTimes(1);
    expect(onUpdateProfile).toHaveBeenCalledWith(expect.objectContaining({ name: "Updated Candidate" }));
    expect(screen.getByText("Profile updated successfully!", { exact: false })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    // Auto-closes after the 800ms confirmation toast
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose on Cancel, header close button, and backdrop click", () => {
    const onClose = vi.fn();
    const { container } = renderModal({ onClose });

    // Modal card and backdrop lack ARIA roles, so query by CSS class
    fireEvent.click(container.querySelector(".profile-modal-card"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTitle("Close"));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(container.querySelector(".profile-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
