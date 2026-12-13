import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CoursesView from "./CoursesView.jsx";

const STORAGE_KEY = "prepos_course_progress_v1";

const renderCourses = (onBack = vi.fn()) =>
  render(<CoursesView onBackToDashboard={onBack} />);

describe("CoursesView", () => {
  let errorSpy;
  let warnSpy;

  beforeEach(() => {
    // Silence expected fallback logs when fetch is mocked to fail
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  // Fallback dataset and Dashboard back navigation
  it("renders fallback courses when API fetch fails and supports back navigation", async () => {
    const onBackToDashboard = vi.fn();
    renderCourses(onBackToDashboard);

    expect(await screen.findByText("Data Structures & Algorithms Deep Dive")).toBeInTheDocument();
    expect(screen.getByText("System Design & Distributed Architectures")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });

  // Category pills, search input, empty state, and Clear Filters
  it("filters courses by category and search query and resets via Clear Filters", async () => {
    renderCourses();
    await screen.findByText("Data Structures & Algorithms Deep Dive");

    fireEvent.click(screen.getByRole("button", { name: "Algorithms" }));
    expect(screen.getByText("Data Structures & Algorithms Deep Dive")).toBeInTheDocument();
    expect(screen.queryByText("System Design & Distributed Architectures")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "System Design" }));
    expect(screen.getByText("System Design & Distributed Architectures")).toBeInTheDocument();
    expect(screen.queryByText("Data Structures & Algorithms Deep Dive")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    fireEvent.change(screen.getByPlaceholderText("Search Courses"), {
      target: { value: "Quantum Computing" },
    });

    expect(screen.getByText("No courses found")).toBeInTheDocument();
    expect(screen.getByText('No courses match your search "Quantum Computing" in All.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }));
    expect(screen.getByText("Data Structures & Algorithms Deep Dive")).toBeInTheDocument();
    expect(screen.getByText("System Design & Distributed Architectures")).toBeInTheDocument();
  });

  // Progress ring percentage and enrolled count computed from localStorage
  it("calculates overall progress summary from localStorage", async () => {
    // 2 completed out of 3 total lessons across both fallback courses -> 67%, 2 enrolled courses
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        "dsa-deep-dive": ["les-1-1"],
        "system-design-master": ["les-2-1"],
      })
    );

    renderCourses();
    await screen.findByText("Data Structures & Algorithms Deep Dive");

    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Continue Learning" })).toHaveLength(2);
  });

  // Enrolling opens CoursePlayerView, and Back to Catalog returns with updated button state
  it("opens a course into CoursePlayerView and returns to the catalog", async () => {
    renderCourses();
    await screen.findByText("Data Structures & Algorithms Deep Dive");

    const enrollButtons = screen.getAllByRole("button", { name: "Enroll Now" });
    fireEvent.click(enrollButtons[0]);

    expect(await screen.findByRole("button", { name: "Back to Catalog" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Data Structures & Algorithms Deep Dive" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back to Catalog" }));
    expect(await screen.findByText("Premium Preparation Courses")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue Learning" })).toBeInTheDocument();
  });

  // GitHub Project Finder and HackerNews Live Tech Feed tabs with mocked API responses
  it("switches to GitHub Project Finder and Live Tech Feed tabs and displays API results or fallback gracefully", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        if (url === "/api/courses.json") throw new Error("Offline");
        if (url.includes("api.github.com")) {
          return {
            ok: true,
            json: async () => ({
              items: [
                {
                  id: 101,
                  name: "coding-interview-university",
                  full_name: "jwasham/coding-interview-university",
                  stargazers_count: 300000,
                  forks_count: 75000,
                  description: "A complete computer science study plan.",
                  html_url: "https://github.com/jwasham/coding-interview-university",
                  topics: ["algorithms"],
                },
              ],
            }),
          };
        }
        if (url.includes("topstories.json")) return { ok: true, json: async () => [5001] };
        if (url.includes("item/5001.json")) {
          return {
            ok: true,
            json: async () => ({
              id: 5001,
              title: "Understanding Distributed Consensus",
              by: "sys_eng",
              score: 420,
              descendants: 85,
              url: "https://example.com/raft",
              time: 1700000000,
            }),
          };
        }
        throw new Error("Unexpected URL");
      })
    );

    renderCourses();
    await screen.findByText("Data Structures & Algorithms Deep Dive");

    fireEvent.click(screen.getByRole("button", { name: "GitHub Project Finder" }));
    expect(await screen.findByText("coding-interview-university")).toBeInTheDocument();
    expect(screen.getByText("A complete computer science study plan.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Live Tech Feed" }));
    expect(await screen.findByText("Understanding Distributed Consensus")).toBeInTheDocument();
    expect(screen.getByText("Posted by @sys_eng")).toBeInTheDocument();
    expect(screen.getByText("420 points")).toBeInTheDocument();
    expect(screen.getByText("85 comments")).toBeInTheDocument();

    expect(errorSpy).toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalled();
  });

  // Edge case: GitHub and HackerNews API rejections leave tab headers intact without crashing
  it("handles GitHub and HackerNews API failures gracefully without crashing", async () => {
    renderCourses();
    await screen.findByText("Data Structures & Algorithms Deep Dive");

    fireEvent.click(screen.getByRole("button", { name: "GitHub Project Finder" }));
    await waitFor(() => {
      expect(screen.queryByText(/Fetching repos from GitHub/)).not.toBeInTheDocument();
    });
    expect(screen.getByText("Live GitHub Repositories API Search")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Live Tech Feed" }));
    expect(screen.getByText("HackerNews Live Firebase API Feed")).toBeInTheDocument();
  });
});
