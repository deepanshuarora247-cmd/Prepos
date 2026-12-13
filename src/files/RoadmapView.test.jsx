import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RoadmapView from "./RoadmapView.jsx";

function renderRoadmap(onBackToDashboard = vi.fn()) {
  return render(<RoadmapView onBackToDashboard={onBackToDashboard} />);
}

describe("RoadmapView", () => {
  it("renders roadmap header, initial Frontend Engineering track, and calls onBackToDashboard", () => {
    const onBackToDashboard = vi.fn();
    renderRoadmap(onBackToDashboard);

    expect(screen.getByText("Tech Masterclass Roadmap")).toBeInTheDocument();
    expect(screen.getByText("0 / 22 (0%)")).toBeInTheDocument();
    expect(screen.getByText("Modern DOM, Semantic HTML & CSS Layouts")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });

  it("switches engineering tracks via track tabs", () => {
    renderRoadmap();

    fireEvent.click(screen.getByRole("button", { name: /Backend Engineering/ }));
    expect(screen.getByPlaceholderText("Search Backend Engineering milestones...")).toBeInTheDocument();
    expect(screen.getByText("Server Environments & REST/GraphQL API Design")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Algorithms & Practice/ }));
    expect(screen.getByText("Arrays, HashMaps & Two Pointers")).toBeInTheDocument();
  });

  it("filters milestones via search and renders empty state with Clear Search", () => {
    renderRoadmap();

    const searchInput = screen.getByPlaceholderText("Search Frontend Engineering milestones...");
    fireEvent.change(searchInput, { target: { value: "Hydration" } });

    expect(screen.getByText("Web Performance, Core Web Vitals & Hydration")).toBeInTheDocument();
    expect(screen.queryByText("Modern DOM, Semantic HTML & CSS Layouts")).not.toBeInTheDocument();

    // Show empty state when nothing matches, then reset via Clear Search
    fireEvent.change(searchInput, { target: { value: "NonExistentTopicXYZ" } });
    expect(screen.getByText("No milestones match", { exact: false })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear Search" }));
    expect(searchInput.value).toBe("");
    expect(screen.getByText("Modern DOM, Semantic HTML & CSS Layouts")).toBeInTheDocument();
  });

  it("toggles milestone completion, updates progress bar, and persists to localStorage", () => {
    const { container } = renderRoadmap();

    fireEvent.click(screen.getAllByRole("button", { name: "Mark Achieved" })[0]);

    expect(screen.getByText("1 / 22 (5%)")).toBeInTheDocument();
    // Progress fill bar has no role/text, so query by class to check width style
    expect(container.querySelector(".progress-bar-fill").style.width).toBe("5%");

    const saved = JSON.parse(localStorage.getItem("prepos_completed_roadmap_milestones"));
    expect(saved["fe-1"]).toBe(true);

    // Toggle back to incomplete via the circular milestone node button
    fireEvent.click(screen.getByTitle("Mark as Incomplete"));
    expect(screen.getByText("0 / 22 (0%)")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("prepos_completed_roadmap_milestones"))["fe-1"]).toBe(false);
  });

  it("loads completed milestones from localStorage on initial mount", () => {
    localStorage.setItem(
      "prepos_completed_roadmap_milestones",
      JSON.stringify({ "fe-1": true, "fe-2": true })
    );

    renderRoadmap();
    expect(screen.getByText("2 / 22 (9%)")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Done" })).toHaveLength(2);
  });

  it("opens milestone detail modal, toggles completion from modal, and closes with Escape", () => {
    renderRoadmap();

    fireEvent.click(screen.getAllByRole("button", { name: "Open Modal" })[0]);

    expect(screen.getByText("Core Study Syllabus & Cheatsheets")).toBeInTheDocument();
    expect(screen.getByText("Mastery Action Items")).toBeInTheDocument();

    const modalActionBtn = screen.getByText("Mark as Achieved");
    fireEvent.click(modalActionBtn);
    expect(modalActionBtn).toHaveTextContent("Mark as Incomplete");
    expect(screen.getByText("1 / 22 (5%)")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByText("Core Study Syllabus & Cheatsheets")).not.toBeInTheDocument();
  });

  it("opens Strategy Guidance, Track Overview, Preparation Blueprint, and Interactive Timeline modals", () => {
    renderRoadmap();

    // Strategy Guidance modal
    fireEvent.click(screen.getByRole("button", { name: "Open Strategy Modal" }));
    expect(screen.getByText("Prep Strategy & Masterclass Blueprint")).toBeInTheDocument();
    expect(screen.getByText("Phase 1: Pattern Recognition")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Prep Strategy & Masterclass Blueprint")).not.toBeInTheDocument();

    // Preparation Blueprint modal
    fireEvent.click(screen.getByRole("button", { name: "Preparation Blueprint" }));
    expect(screen.getByText("Mastery Curriculum Pillars")).toBeInTheDocument();
    expect(screen.getByText("Pillar 1: Data Structures & Algorithms")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByText("Mastery Curriculum Pillars")).not.toBeInTheDocument();

    // Interactive Timeline modal
    fireEvent.click(screen.getByRole("button", { name: "Interactive Timeline" }));
    expect(screen.getByText("Interactive Timeline — Frontend Engineering")).toBeInTheDocument();
    fireEvent.click(screen.getAllByTitle("Toggle Milestone Completion")[0]);
    expect(screen.getByText("1 / 22 (5%)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    // Track Overview modal from sidebar + Switch to this Track
    fireEvent.click(screen.getAllByText("Backend Engineering")[1]);
    expect(screen.getByText("All Milestones in this Track (4)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Switch to this Track" }));
    expect(screen.queryByText("All Milestones in this Track (4)")).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search Backend Engineering milestones...")).toBeInTheDocument();
  });
});
