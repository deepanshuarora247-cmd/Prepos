import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CodingProblems from "./CodingProblems";

const API_URL = "https://jsonplaceholder.typicode.com/posts";

const SAMPLE_PROBLEMS = [
  {
    id: 1,
    title: "Two Sum",
    body: "Given an array of integers nums and an integer target, return indices of the two numbers.",
  },
  {
    id: 2,
    title: "Valid Parentheses",
    body: "Determine if the input string containing brackets is valid.",
  },
];

describe("CodingProblems", () => {
  it("shows loading state while fetch is pending and renders fetched problems on success", async () => {
    let resolveFetch;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<CodingProblems />);

    expect(screen.getByRole("heading", { name: "Coding Problems Feed" })).toBeInTheDocument();
    expect(
      screen.getByText("Practice problem descriptions fetched dynamically from REST API")
    ).toBeInTheDocument();
    expect(screen.getByText("Loading problems...")).toBeInTheDocument();
    expect(screen.queryByText(/problems$/i)).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(API_URL);

    resolveFetch({
      ok: true,
      json: async () => SAMPLE_PROBLEMS,
    });

    expect(await screen.findByText("Two Sum")).toBeInTheDocument();
    expect(screen.queryByText("Loading problems...")).not.toBeInTheDocument();
    expect(screen.getByText("2 problems")).toBeInTheDocument();

    expect(screen.getByText("Problem #1")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Given an array of integers nums and an integer target, return indices of the two numbers."
      )
    ).toBeInTheDocument();

    expect(screen.getByText("Problem #2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Valid Parentheses" })).toBeInTheDocument();
    expect(
      screen.getByText("Determine if the input string containing brackets is valid.")
    ).toBeInTheDocument();
  });

  it("renders empty state when API returns an empty array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [],
      }))
    );

    render(<CodingProblems />);

    expect(await screen.findByText("No problems found.")).toBeInTheDocument();
    expect(screen.queryByText(/0 problems/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Problem #/i)).not.toBeInTheDocument();
  });

  it("renders error state with Retry button when fetch rejects", async () => {
    // Uses default rejecting fetch stub from test setup
    render(<CodingProblems />);

    expect(await screen.findByText("Failed to load problems.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByText("Loading problems...")).not.toBeInTheDocument();
  });

  it("renders error state when API responds with a non-OK status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 500,
      }))
    );

    render(<CodingProblems />);

    expect(await screen.findByText("Failed to load problems.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("retries fetching problems when Retry is clicked and displays results on recovery", async () => {
    let resolveRetry;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRetry = resolve;
          })
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<CodingProblems />);

    const retryButton = await screen.findByRole("button", { name: "Retry" });
    fireEvent.click(retryButton);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Loading problems...")).toBeInTheDocument();
    expect(screen.queryByText("Failed to load problems.")).not.toBeInTheDocument();

    resolveRetry({
      ok: true,
      json: async () => [SAMPLE_PROBLEMS[0]],
    });

    await waitFor(() => {
      expect(screen.getByText("Two Sum")).toBeInTheDocument();
    });
    expect(screen.getByText("1 problems")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });
});
