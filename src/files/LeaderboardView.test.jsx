import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LeaderboardView from "./LeaderboardView.jsx";

const renderLeaderboard = (onBack = vi.fn()) =>
  render(<LeaderboardView onBackToDashboard={onBack} />);

describe("LeaderboardView", () => {
  // Initial layout: header, 3 podium cards, 5 rows per page, user rank bar, and back button
  it("renders global leaderboard header, podium, initial paginated rows, and bottom user rank bar", () => {
    const onBackToDashboard = vi.fn();
    const { container } = renderLeaderboard(onBackToDashboard);

    expect(screen.getByText("Global Leaderboard")).toBeInTheDocument();
    expect(screen.getByText("Showing 11 of 11")).toBeInTheDocument();
    // Podium cards and table rows use styled <div>s without list/row ARIA roles
    expect(container.querySelectorAll(".podium-card")).toHaveLength(3);
    expect(container.querySelectorAll(".leaderboard-table-row")).toHaveLength(5);
    expect(screen.getByText("@aarav_codes")).toBeInTheDocument();
    expect(screen.getByText("@dkim_algo")).toBeInTheDocument();
    expect(screen.queryByText("@priya_tech")).not.toBeInTheDocument();

    // Bottom current-user rank bar
    expect(screen.getByText("YOUR RANK")).toBeInTheDocument();
    expect(screen.getByText("#42")).toBeInTheDocument();
    expect(screen.getByText("Top 5% Globally")).toBeInTheDocument();
    expect(screen.getByText("142")).toBeInTheDocument();
    expect(screen.getByText("1,950 pts")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });

  // Search by handle or company, clear search, and empty state reset
  it("filters by name, handle, or company, clears search, and displays empty state", () => {
    renderLeaderboard();
    const searchInput = screen.getByPlaceholderText("Search by name, handle, company...");

    fireEvent.change(searchInput, { target: { value: "@lucas_r" } });
    expect(screen.getByText("Showing 1 of 11")).toBeInTheDocument();
    expect(screen.getByText("Lucas Rossi")).toBeInTheDocument();
    expect(screen.queryByText("CHAMPION")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "✕" }));
    expect(screen.getByText("Showing 11 of 11")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "Stripe" } });
    expect(screen.getByText("Lucas Rossi")).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "NoSuchEngineer" } });
    expect(screen.getByText("No rankers found")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
    expect(screen.getByText("Showing 11 of 11")).toBeInTheDocument();
  });

  // Company filter dropdown and toolbar Reset button
  it("filters by company category dropdown and resets filters", () => {
    renderLeaderboard();

    // First dropdown filters by company; second filters sort order
    const [companySelect] = screen.getAllByRole("combobox");
    fireEvent.change(companySelect, { target: { value: "Google" } });

    expect(screen.getByText("Showing 2 of 11")).toBeInTheDocument();
    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
    expect(screen.getByText("Elena Rostova")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByText("Showing 11 of 11")).toBeInTheDocument();
  });

  // Points sorting via both the toolbar toggle button and the Points column button
  it("toggles ascending and descending points sort order", () => {
    const { container } = renderLeaderboard();

    // Query first table row directly to verify who is ranked #1 in current sort order
    expect(container.querySelector(".leaderboard-table-row")).toHaveTextContent("Aarav Sharma");

    fireEvent.click(screen.getByRole("button", { name: "High to Low" }));
    expect(screen.getByRole("button", { name: "Low to High" })).toBeInTheDocument();
    expect(container.querySelector(".leaderboard-table-row")).toHaveTextContent("Deepanshu A. (You)");

    fireEvent.click(screen.getByRole("button", { name: "Points" }));
    expect(container.querySelector(".leaderboard-table-row")).toHaveTextContent("Aarav Sharma");
  });

  // Pagination across 3 pages (5 items per page)
  it("paginates through rankers using Pagination controls", () => {
    const { container } = renderLeaderboard();

    // Summary text is split across <strong> elements, so query its wrapper span
    expect(container.querySelector(".pagination-summary")).toHaveTextContent("Showing 1–5 of 11 rankers");

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(container.querySelector(".pagination-summary")).toHaveTextContent("Showing 6–10 of 11 rankers");
    expect(screen.getByText("Priya Sundaram")).toBeInTheDocument();
    expect(screen.getByText("Aisha Khan")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(container.querySelector(".pagination-summary")).toHaveTextContent("Showing 11–11 of 11 rankers");
    expect(screen.getByText("Deepanshu A. (You)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
});
