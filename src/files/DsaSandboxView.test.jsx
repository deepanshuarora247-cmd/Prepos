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

  it("opens a problem when clicking its Solve button and shows problem details", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} />);

    // Find all "Solve" buttons (one per problem row) and click the second one (Two Sum)
    const solveButtons = screen.getAllByRole("button", { name: /Solve/i });
    fireEvent.click(solveButtons[1]);

    // Check that the Two Sum problem details are visible
    expect(screen.getByRole("heading", { name: "Two Sum" })).toBeInTheDocument();
    expect(screen.getByText("52.4%")).toBeInTheDocument();
    expect(screen.getByText("Meta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Run" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Testcases" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Console" })).toBeInTheDocument();
    expect(
      screen.getByText(/Click Run or press Ctrl \+ Enter \(Cmd \+ Enter\) to test your code/i)
    ).toBeInTheDocument();
  });

  it("filters questions by category name in the search box and shows empty state for no matches", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} />);

    const searchBox = screen.getByPlaceholderText("Search Questions");

    // Searching by a category name like "heap" should find Heap problems
    fireEvent.change(searchBox, { target: { value: "heap" } });
    expect(screen.getByText("Kth Largest Element in an Array")).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();

    // Searching for something that does not exist should show the empty state message
    fireEvent.change(searchBox, { target: { value: "graph traversal xyz" } });
    expect(screen.getByText(/No questions match your query/i)).toBeInTheDocument();
  });

  it("keeps edited code separate for each programming language", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="two-sum" />);

    const editor = screen.getByPlaceholderText("// Write your code here...");

    // Edit the JavaScript code
    fireEvent.change(editor, { target: { value: "// my js solution" } });
    expect(editor).toHaveValue("// my js solution");

    // Switch to Python and write custom Python code
    fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));
    fireEvent.click(screen.getByRole("button", { name: "Python 3" }));
    fireEvent.change(editor, { target: { value: "# my python solution" } });
    expect(editor).toHaveValue("# my python solution");

    // Switch back to JavaScript and confirm our earlier edit is still saved
    fireEvent.click(screen.getByRole("button", { name: "Python" }));
    fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));
    expect(editor).toHaveValue("// my js solution");
  });

  it("shows an empty editor when a problem has no starter code for the selected language", () => {
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="valid-parentheses" />);

    const editor = screen.getByPlaceholderText("// Write your code here...");
    expect(editor.value).toContain("function isValid(s)");

    // Valid Parentheses does not define C++ starter code, so the editor should become empty
    fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));
    fireEvent.click(screen.getByRole("button", { name: "C++ 20" }));
    expect(editor).toHaveValue("");
  });

  it("closes the language dropdown when clicking outside on the backdrop", () => {
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="two-sum" />
    );

    // Open the language menu
    fireEvent.click(screen.getByRole("button", { name: "JavaScript" }));
    expect(screen.getByRole("button", { name: "Java 17" })).toBeInTheDocument();

    // Click the backdrop behind the dropdown to close it
    const backdrop = container.querySelector(".notification-popover-backdrop");
    fireEvent.click(backdrop);

    expect(screen.queryByRole("button", { name: "Java 17" })).not.toBeInTheDocument();
  });

  it("updates editor line numbers as code lines are added", () => {
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="two-sum" />
    );

    const editor = screen.getByPlaceholderText("// Write your code here...");

    // Type 3 lines of code and verify 3 line numbers (1, 2, 3) are displayed
    fireEvent.change(editor, { target: { value: "line 1\nline 2\nline 3" } });

    const lineNumbers = container.querySelectorAll(".ide-line-num-item");
    expect(lineNumbers).toHaveLength(3);
    expect(lineNumbers[0]).toHaveTextContent("1");
    expect(lineNumbers[2]).toHaveTextContent("3");
  });

  it("runs tests with Cmd+Enter and does not increase solved count for an already solved problem", () => {
    vi.useFakeTimers();
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="two-sum" />
    );

    // Two Sum starts as already solved, so initial solved count is 1 / 7
    expect(screen.getByText("1 / 7")).toBeInTheDocument();

    const editor = screen.getByPlaceholderText("// Write your code here...");

    // Pressing a regular key should not start running tests
    fireEvent.keyDown(editor, { key: "a" });
    expect(
      screen.queryByText("Evaluating solution against test cases...")
    ).not.toBeInTheDocument();

    // Pressing Cmd+Enter (metaKey: true) should run the test cases
    fireEvent.keyDown(editor, { key: "Enter", metaKey: true });
    expect(screen.getByText("Evaluating solution against test cases...")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByText("All Test Cases Passed!")).toBeInTheDocument();
    // Solved count stays 1 / 7 because Two Sum was already solved
    expect(screen.getByText("1 / 7")).toBeInTheDocument();

    // Check Case 3 output in the console
    fireEvent.click(screen.getByRole("button", { name: "Case 3" }));
    const consoleDetails = container.querySelector(".ide-console-results-details");
    expect(within(consoleDetails).getByText("nums = [3, 3], target = 6")).toBeInTheDocument();
    // Both Expected and Received should show [0, 1]
    expect(within(consoleDetails).getAllByText("[0, 1]")).toHaveLength(2);
  });

  it("runs code when clicking the Run button and updates solved count", () => {
    vi.useFakeTimers();
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="valid-parentheses" />);

    expect(screen.getByText("1 / 7")).toBeInTheDocument();

    // Click the Run button in the editor toolbar
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    expect(screen.getByText("Evaluating solution against test cases...")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByText("All Test Cases Passed!")).toBeInTheDocument();
    expect(screen.getByText("2 / 7")).toBeInTheDocument();
  });

  it("shows Testcases before running for every question and allows switching cases", () => {
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="valid-parentheses" />
    );

    // Every question has Case 1, Case 2, and Case 3 visible in the Testcases tab
    const details = container.querySelector(".ide-console-results-details");
    expect(within(details).getByText('s = "()[]{}"')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Case 3" }));
    expect(within(details).getByText('s = "(]"')).toBeInTheDocument();
    expect(within(details).getByText("false")).toBeInTheDocument();

    // Go back and open Binary Tree Inorder Traversal; it also shows its own 3 test cases
    fireEvent.click(screen.getByRole("button", { name: /All Problems/i }));
    fireEvent.click(screen.getByRole("button", { name: "Binary Tree Inorder Traversal" }));

    const treeDetails = container.querySelector(".ide-console-results-details");
    expect(within(treeDetails).getByText("root = [1,null,2,3]")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Case 2" }));
    expect(within(treeDetails).getByText("root = []")).toBeInTheDocument();
  });

  it("shows Console tab output including console.log statements and lets users clear it", () => {
    vi.useFakeTimers();
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="kth-largest" />);

    // Open Console tab before running
    fireEvent.click(screen.getByRole("button", { name: "Console" }));
    expect(screen.getByText(/No console output yet/i)).toBeInTheDocument();

    // Write a real working solution with a console.log statement and click Run
    const editor = screen.getByPlaceholderText("// Write your code here...");
    fireEvent.change(editor, {
      target: {
        value:
          'function findKthLargest(nums, k) {\n  console.log("checking kth");\n  return nums.slice().sort((a, b) => b - a)[k - 1];\n}'
      }
    });
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    act(() => {
      vi.advanceTimersByTime(600);
    });

    // Console shows language header, one stdout log per test case (3 total), and pass summary
    expect(screen.getByText(/Running JavaScript on "Kth Largest Element in an Array"/i)).toBeInTheDocument();
    expect(screen.getAllByText("[stdout] checking kth")).toHaveLength(3);
    expect(screen.getByText("Passed 3 / 3 test cases.")).toBeInTheDocument();

    // Clear console logs
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText(/No console output yet/i)).toBeInTheDocument();
  });

  it("shows failed status when running empty code", () => {
    vi.useFakeTimers();
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="merge-k-sorted" />);

    const editor = screen.getByPlaceholderText("// Write your code here...");
    fireEvent.change(editor, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(screen.getByText("Wrong Answer / Execution Failed")).toBeInTheDocument();
    expect(screen.getByText("(empty code)")).toBeInTheDocument();
    // Solved count remains 1 / 7
    expect(screen.getByText("1 / 7")).toBeInTheDocument();
  });

  it("fails test cases when code returns a wrong answer or only passes some cases", () => {
    vi.useFakeTimers();
    const { container } = render(
      <DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="valid-parentheses" />
    );

    // Always returning true passes Case 1 and Case 2, but fails Case 3 (s = "(]")
    const editor = screen.getByPlaceholderText("// Write your code here...");
    fireEvent.change(editor, {
      target: { value: "function isValid(s) {\n  return true;\n}" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Run" }));

    act(() => {
      vi.advanceTimersByTime(600);
    });

    // Overall run must fail and not mark the question solved
    expect(screen.getByText("Wrong Answer / Execution Failed")).toBeInTheDocument();
    expect(screen.getByText("1 / 7")).toBeInTheDocument();

    // Case 1 passed, Case 3 failed with Expected: false and Received: true
    expect(screen.getByRole("button", { name: "Case 1" })).toHaveClass("passed");
    const case3Tab = screen.getByRole("button", { name: "Case 3" });
    expect(case3Tab).toHaveClass("failed");
    fireEvent.click(case3Tab);

    const details = container.querySelector(".ide-console-results-details");
    expect(within(details).getByText("false")).toBeInTheDocument();
    expect(within(details).getByText("true")).toBeInTheDocument();

    // Console shows exact pass count (2 / 3)
    fireEvent.click(screen.getByRole("button", { name: "Console" }));
    expect(screen.getByText("Failed: 2 / 3 test cases passed.")).toBeInTheDocument();
  });

  it("fails gracefully when code has a syntax error or unimplemented stub", () => {
    vi.useFakeTimers();
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="merge-k-sorted" />);

    // Running the unimplemented starter stub returns undefined, so it fails
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText("Wrong Answer / Execution Failed")).toBeInTheDocument();
    expect(screen.getByText("undefined")).toBeInTheDocument();

    // Writing invalid syntax shows a SyntaxError instead of crashing
    const editor = screen.getByPlaceholderText("// Write your code here...");
    fireEvent.change(editor, { target: { value: "function mergeKLists( {" } });
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText("Wrong Answer / Execution Failed")).toBeInTheDocument();
    expect(screen.getByText(/SyntaxError:/i)).toBeInTheDocument();
  });

  it("evaluates linked list and binary tree problems using ListNode and TreeNode", () => {
    vi.useFakeTimers();
    render(<DsaSandboxView onBackToDashboard={vi.fn()} initialQuestionId="add-two-numbers" />);

    // Run Add Two Numbers starter code (uses ListNode)
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText("All Test Cases Passed!")).toBeInTheDocument();
    expect(screen.getByText("2 / 7")).toBeInTheDocument();

    // Switch to Binary Tree Inorder Traversal (uses TreeNode) and run starter code
    fireEvent.click(screen.getByRole("button", { name: /All Problems/i }));
    fireEvent.click(screen.getByRole("button", { name: "Binary Tree Inorder Traversal" }));
    fireEvent.click(screen.getByRole("button", { name: "Run" }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText("All Test Cases Passed!")).toBeInTheDocument();
    expect(screen.getByText("3 / 7")).toBeInTheDocument();
  });
});
