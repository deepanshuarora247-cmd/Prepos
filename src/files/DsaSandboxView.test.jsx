import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act, within } from "@testing-library/react";
import DsaSandboxView from "./DsaSandboxView";

describe("DsaSandboxView", () => {
  it("renders question list, solved count, and filters by search, difficulty, and category", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} />);

    expect(screen.getByText("DSA Sandbox")).toBeInTheDocument();
    expect(screen.getByText("1 / 7")).toBeInTheDocument();
    expect(screen.getByText("Two Sum")).toBeInTheDocument();
    expect(screen.getByText("Longest Substring Without Repeating Characters")).toBeInTheDocument();

    // Filter by difficulty Easy
    fireEvent.click(screen.getByRole("button", { name: "Easy" }));
    expect(screen.getByText("Two Sum")).toBeInTheDocument();
    expect(screen.getByText("Valid Parentheses")).toBeInTheDocument();
    expect(
      screen.queryByText("Longest Substring Without Repeating Characters")
    ).not.toBeInTheDocument();

    // Filter by category Stack
    fireEvent.click(screen.getByRole("button", { name: "Stack" }));
    expect(screen.getByText("Valid Parentheses")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();

    // Empty state via Databases category
    fireEvent.click(screen.getByRole("button", { name: "Databases" }));
    expect(screen.getByText(/No questions match your query/i)).toBeInTheDocument();

    // Reset difficulty and category filters, then test search and clear button
    for (const btn of screen.getAllByRole("button", { name: "All" })) {
      fireEvent.click(btn);
    }

    const searchInput = screen.getByPlaceholderText("Search Questions");
    fireEvent.change(searchInput, { target: { value: "Inorder" } });
    expect(screen.getByText("Binary Tree Inorder Traversal")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "×" }));
    expect(searchInput).toHaveValue("");
    expect(screen.getByText("Two Sum")).toBeInTheDocument();
  });

  it("opens a question, switches Description and Hints tabs, and returns to list", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Longest Substring Without Repeating Characters" })
    );

    expect(
      screen.getByRole("heading", { name: "Longest Substring Without Repeating Characters" })
    ).toBeInTheDocument();
    expect(screen.getByText("Examples")).toBeInTheDocument();
    expect(screen.getByText("Constraints")).toBeInTheDocument();

    // Switch between Hints and Description tabs
    fireEvent.click(screen.getByRole("button", { name: "Hints (3)" }));
    expect(screen.getByText("Problem Hints & Approach")).toBeInTheDocument();
    expect(screen.getByText("Hint 1")).toBeInTheDocument();
    expect(
      screen.getByText(/Use a sliding window approach with two pointers/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Description" }));
    expect(screen.getByText("Examples")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /All Problems/i }));
    expect(screen.getByPlaceholderText("Search Questions")).toBeInTheDocument();
  });

  it("switches programming language, edits code, and resets to starter template", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="two-sum" />);

    const editor = screen.getByPlaceholderText("// Write your code here...");
    expect(editor.value).toContain("function twoSum(nums, target)");

    // Switch language to Python
    fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));
    fireEvent.click(screen.getByRole("button", { name: "Python 3" }));
    expect(screen.getByRole("button", { name: "Python" })).toBeInTheDocument();
    expect(editor.value).toContain("def twoSum(self, nums: List[int], target: int)");

    // Edit code and reset back to the starter template
    fireEvent.change(editor, { target: { value: "# custom python code" } });
    expect(editor).toHaveValue("# custom python code");

    fireEvent.click(screen.getByRole("button", { name: /Reset/i }));
    expect(editor.value).toContain("def twoSum(self, nums: List[int], target: int)");
  });

  it("runs tests via Ctrl+Enter, updates solved count, and switches test case tabs", () => {
    vi.useFakeTimers();
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="longest-substring" />
    );

    expect(screen.getByText("1 / 7")).toBeInTheDocument();

    const editor = screen.getByPlaceholderText("// Write your code here...");
    fireEvent.keyDown(editor, { key: "Enter", ctrlKey: true });

    expect(screen.getByText("Evaluating solution against test cases...")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByText("All Test Cases Passed!")).toBeInTheDocument();
    expect(screen.getByText("2 / 7")).toBeInTheDocument();

    // Scope to the console output because the same example text appears in the description
    const consoleDetails = container.querySelector(".ide-console-results-details");
    expect(within(consoleDetails).getByText('s = "abcabcbb"')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Case 2" }));
    expect(within(consoleDetails).getByText('s = "bbbbb"')).toBeInTheDocument();
  });

  it("respects initialCategory prop and calls onBackToDashboard", () => {
    const onBackToDashboard = vi.fn();
    render(<DsaSandboxView onBackToDashboard={onBackToDashboard} initialCategory="Tree" />);

    expect(screen.getByText("Binary Tree Inorder Traversal")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Dashboard/i }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });
});
