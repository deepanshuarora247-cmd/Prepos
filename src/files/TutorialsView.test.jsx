import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within, act } from "@testing-library/react";
import TutorialsView, { DEFAULT_TUTORIALS } from "./TutorialsView.jsx";

// Helper to click a category pill (scoped because tutorial cards also render category text inside role="button")
function clickCategory(container, name) {
  const pills = within(container.querySelector(".tutorials-category-pills"));
  fireEvent.click(pills.getByRole("button", { name: new RegExp(name, "i") }));
}

describe("TutorialsView", () => {
  // Show all default blueprints and wire up the Dashboard back button
  it("renders all default tutorials and navigates back to dashboard", () => {
    const onBackToDashboard = vi.fn();
    render(<TutorialsView onBackToDashboard={onBackToDashboard} />);

    expect(screen.getByText(`${DEFAULT_TUTORIALS.length} Technical Blueprints`)).toBeInTheDocument();
    for (const tutorial of DEFAULT_TUTORIALS) {
      expect(screen.getByText(tutorial.title)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });

  // Filter tutorials by category tabs and the Bookmarked tab
  it("filters tutorials by category tabs including Bookmarked", () => {
    localStorage.setItem("prepos_bookmarked_tutorials", JSON.stringify(["sliding-window-pattern"]));
    const { container } = render(<TutorialsView onBackToDashboard={vi.fn()} />);

    clickCategory(container, "System Design");
    expect(screen.getByText("Back of the Envelope Estimation Cheatsheet 2026")).toBeInTheDocument();
    expect(screen.getByText("System Design: Scaling a TinyURL Service to 10M DAU")).toBeInTheDocument();
    expect(screen.queryByText("Dynamic Programming Decoded: Top 5 Patterns")).not.toBeInTheDocument();

    clickCategory(container, "Bookmarked");
    expect(screen.getByText("The Ultimate 5-Step Sliding Window Pattern Guide")).toBeInTheDocument();
    expect(screen.queryByText("System Design: Scaling a TinyURL Service to 10M DAU")).not.toBeInTheDocument();
  });

  // Filter via tag clicks and search box, show empty state, and reset filters
  it("filters by search input, tag click, empty state, and Reset Filters", () => {
    const { container } = render(<TutorialsView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getAllByText("#STAR Method")[0]);
    const searchInput = screen.getByPlaceholderText("Search tutorials, patterns or tags...");
    expect(searchInput).toHaveValue("STAR Method");
    expect(screen.getByText("Mastering the STAR Method for Behavioral Rounds")).toBeInTheDocument();
    expect(screen.queryByText("Dynamic Programming Decoded: Top 5 Patterns")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Clear search"));
    expect(searchInput).toHaveValue("");
    expect(screen.getByText("Dynamic Programming Decoded: Top 5 Patterns")).toBeInTheDocument();

    // Combine category + unmatched query to trigger empty state, then reset
    clickCategory(container, "Languages");
    fireEvent.change(searchInput, { target: { value: "nonexistent-blueprint-xyz" } });
    expect(screen.getByText("No tutorials found")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
    expect(searchInput).toHaveValue("");
    expect(screen.getByText("The Ultimate 5-Step Sliding Window Pattern Guide")).toBeInTheDocument();
    expect(screen.getByText("Concurrency & Deadlocks: Thread Safety Guide")).toBeInTheDocument();
  });

  // Sort cards by popularity (default) and alphabetically by title
  it("sorts tutorials by popularity and alphabetically by title", () => {
    render(<TutorialsView onBackToDashboard={vi.fn()} />);

    // Card titles render as <h3> headings
    const getCardTitles = () =>
      screen.getAllByRole("heading", { level: 3 }).map((el) => el.textContent);

    // Default "popular": highest likes first (TinyURL: 312)
    expect(getCardTitles()[0]).toBe("System Design: Scaling a TinyURL Service to 10M DAU");

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "title" } });
    expect(getCardTitles()[0]).toBe("Back of the Envelope Estimation Cheatsheet 2026");
    expect(getCardTitles().at(-1)).toBe("The Ultimate 5-Step Sliding Window Pattern Guide");
  });

  // Save bookmark, like, and completion flags to localStorage
  it("persists bookmark, like, and completion flags in localStorage", () => {
    const { container } = render(<TutorialsView onBackToDashboard={vi.fn()} />);

    // Scope to a specific card because every card has its own Bookmark/Like/Read buttons
    const slidingCard = screen
      .getByText("The Ultimate 5-Step Sliding Window Pattern Guide")
      .closest(".tutorial-card");

    fireEvent.click(within(slidingCard).getByTitle("Bookmark Guide"));
    expect(JSON.parse(localStorage.getItem("prepos_bookmarked_tutorials"))).toContain(
      "sliding-window-pattern"
    );
    expect(within(slidingCard).getByTitle("Remove Bookmark")).toBeInTheDocument();

    const likeBtn = within(slidingCard).getByTitle("Like this tutorial");
    expect(likeBtn).toHaveTextContent("142");
    fireEvent.click(likeBtn);
    expect(likeBtn).toHaveTextContent("143");
    expect(JSON.parse(localStorage.getItem("prepos_liked_tutorials"))).toContain(
      "sliding-window-pattern"
    );

    // Open reader modal and mark as completed
    fireEvent.click(within(slidingCard).getByRole("button", { name: "Read Blueprint" }));
    const markReadBtn = screen.getByTitle("Toggle Read / Unread Status");
    expect(markReadBtn).toHaveTextContent("Mark as Read");
    fireEvent.click(markReadBtn);

    expect(markReadBtn).toHaveTextContent("Completed");
    expect(JSON.parse(localStorage.getItem("prepos_completed_tutorials"))).toContain(
      "sliding-window-pattern"
    );
    // Query ribbon class directly since "Completed" also appears on the button and hero stat
    expect(container.querySelector(".tutorial-completed-ribbon")).toHaveTextContent("Completed");
  });

  // Open reader modal, step through tutorials, and close with Escape
  it("opens reader modal, navigates prev/next tutorials, and closes on Escape", () => {
    render(<TutorialsView onBackToDashboard={vi.fn()} />);

    fireEvent.click(
      screen.getByText("The Ultimate 5-Step Sliding Window Pattern Guide").closest(".tutorial-card")
    );

    expect(screen.getByText(`Guide 1 of ${DEFAULT_TUTORIALS.length}`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous Tutorial" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next Tutorial" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Next Tutorial" }));
    expect(screen.getByText(`Guide 2 of ${DEFAULT_TUTORIALS.length}`)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Back of the Envelope Estimation Cheatsheet 2026",
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous Tutorial" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Previous Tutorial" }));
    expect(screen.getByText(`Guide 1 of ${DEFAULT_TUTORIALS.length}`)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByText(`Guide 1 of ${DEFAULT_TUTORIALS.length}`)).not.toBeInTheDocument();
  });

  // Interactive CapacityEstimator sliders recalculate QPS and storage values
  it("updates CapacityEstimator QPS and storage projections when sliders change", () => {
    render(<TutorialsView onBackToDashboard={vi.fn()} initialTutorialId="system-design-back-of-envelope" />);

    expect(screen.getByText("Live Capacity Estimator Calculator")).toBeInTheDocument();
    const sliders = screen.getAllByRole("slider");
    expect(sliders).toHaveLength(3);

    // Default: 10M DAU, 20 req/day, 2 KB => 2,315 req/s
    expect(screen.getByText("10 Million")).toBeInTheDocument();
    expect(screen.getByText("2,315 req/s")).toBeInTheDocument();
    expect(screen.getByText("4,630 req/s")).toBeInTheDocument();

    fireEvent.change(sliders[0], { target: { value: "20" } });
    expect(screen.getByText("20 Million")).toBeInTheDocument();
    expect(screen.getByText("4,630 req/s")).toBeInTheDocument();
    expect(screen.getByText("9,260 req/s")).toBeInTheDocument();

    fireEvent.change(sliders[1], { target: { value: "40" } });
    expect(screen.getByText("40 req/day")).toBeInTheDocument();
    expect(screen.getByText("9,259 req/s")).toBeInTheDocument();

    fireEvent.change(sliders[2], { target: { value: "5" } });
    expect(screen.getByText("5 KB")).toBeInTheDocument();
  });

  // Copy code snippet to clipboard and reset "Copied!" label after timeout
  it("copies code snippet to clipboard and resets Copied state after timeout", () => {
    vi.useFakeTimers();
    render(<TutorialsView onBackToDashboard={vi.fn()} initialTutorialId="sliding-window-pattern" />);

    fireEvent.click(screen.getByRole("button", { name: "Copy Code" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining("function lengthOfLongestSubstring")
    );
    expect(screen.getByText("Copied!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(screen.getByRole("button", { name: "Copy Code" })).toBeInTheDocument();
  });

  // Call the right navigation callback for DSA, System Design, and Behavioral banners
  it("triggers related action callbacks for DSA, System Design, and Behavioral views", () => {
    const onNavigateToDsa = vi.fn();
    const onNavigateToSysDesign = vi.fn();
    const onNavigateToBehavioral = vi.fn();
    const sharedProps = {
      onBackToDashboard: vi.fn(),
      onNavigateToDsa,
      onNavigateToSysDesign,
      onNavigateToBehavioral,
    };

    const { rerender } = render(<TutorialsView {...sharedProps} initialTutorialId="sliding-window-pattern" />);
    fireEvent.click(screen.getByRole("button", { name: "Practice in DSA Sandbox" }));
    expect(onNavigateToDsa).toHaveBeenCalledWith("longest-substring", "DSA");

    rerender(<TutorialsView {...sharedProps} initialTutorialId="url-shortener-design" />);
    fireEvent.click(screen.getByRole("button", { name: "Open System Design Studio" }));
    expect(onNavigateToSysDesign).toHaveBeenCalledTimes(1);

    rerender(<TutorialsView {...sharedProps} initialTutorialId="star-method-behavioral" />);
    fireEvent.click(screen.getByRole("button", { name: "Launch Behavioral AI Mock" }));
    expect(onNavigateToBehavioral).toHaveBeenCalledTimes(1);
  });

  // Open a tutorial directly via initialTutorialId and sync state from backend fetch
  it("opens initialTutorialId directly and syncs backend tutorial state if returned", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              bookmarkedIds: ["dp-patterns-guide"],
              likedIds: ["dp-patterns-guide"],
              completedIds: ["dp-patterns-guide"],
            }),
        })
      )
    );

    render(<TutorialsView onBackToDashboard={vi.fn()} initialTutorialId="dp-patterns-guide" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Dynamic Programming Decoded: Top 5 Patterns" })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem("prepos_bookmarked_tutorials"))).toEqual([
        "dp-patterns-guide",
      ]);
    });
  });
});
