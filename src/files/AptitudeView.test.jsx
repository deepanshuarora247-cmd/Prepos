import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import AptitudeView from "./AptitudeView";

describe("AptitudeView", () => {
  it("renders dashboard categories and modes and allows switching them", () => {
    render(<AptitudeView onBackToDashboard={vi.fn()} />);

    expect(screen.getByText("Aptitude & Logical Suite")).toBeInTheDocument();
    expect(screen.getByText("All Topics Combined")).toBeInTheDocument();
    expect(screen.getByText("9 Questions")).toBeInTheDocument();
    expect(screen.getByText("Quantitative Ability")).toBeInTheDocument();
    expect(screen.getByText("Logical Reasoning")).toBeInTheDocument();
    expect(screen.getByText("Data Interpretation")).toBeInTheDocument();
    expect(screen.getByText("1 Questions")).toBeInTheDocument();

    // Select a category and switch to Timed Simulator mode
    const diBtn = screen.getByRole("button", { name: /Data Interpretation/i });
    fireEvent.click(diBtn);
    expect(diBtn).toHaveClass("active", "emerald");

    const timedBtn = screen.getByRole("button", { name: /Timed Simulator/i });
    fireEvent.click(timedBtn);
    expect(timedBtn).toHaveClass("active", "emerald");
  });

  it("supports Practice Mode instant submit, explanation display, and flag toggle", () => {
    render(<AptitudeView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Data Interpretation/i }));
    fireEvent.click(screen.getByRole("button", { name: /Begin Practice Session/i }));

    expect(screen.getByText("Question 1 of 1")).toBeInTheDocument();
    const submitBtn = screen.getByRole("button", { name: /Submit & Validate/i });
    expect(submitBtn).toBeDisabled();

    // Toggle the review flag on and off
    fireEvent.click(screen.getByRole("button", { name: /Flag for review/i }));
    expect(screen.getByText("Flagged")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Remove flag/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Remove flag/i }));
    expect(screen.queryByText("Flagged")).not.toBeInTheDocument();

    // Pick a wrong option, submit, and verify feedback + report card
    const wrongOption = screen.getByRole("button", { name: /\+5%/i });
    fireEvent.click(wrongOption);
    expect(wrongOption).toHaveClass("is-selected");
    expect(submitBtn).toBeEnabled();

    fireEvent.click(submitBtn);
    expect(wrongOption).toHaveClass("is-wrong");
    expect(screen.getByRole("button", { name: /0%/i })).toHaveClass("is-correct");
    expect(screen.getByText("Explanation:")).toBeInTheDocument();
    expect(screen.getByText(/Let original revenue = 100/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Finish Assessment/i }));
    expect(screen.getByText("Assessment Report Card")).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("0 / 1 Correct")).toBeInTheDocument();
  });

  it("runs Timed Simulator countdown, auto-advances on timeout, and shows report card", () => {
    vi.useFakeTimers();
    render(<AptitudeView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Quantitative Ability/i }));
    fireEvent.click(screen.getByRole("button", { name: /Timed Simulator/i }));
    fireEvent.click(screen.getByRole("button", { name: /Begin Practice Session/i }));

    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByText("Timer: 60s")).toBeInTheDocument();
    expect(screen.getByText("00:00")).toBeInTheDocument();

    // Answer Q1 correctly (200m)
    fireEvent.click(screen.getByRole("button", { name: /200m/i }));

    // Advance 5 seconds and check countdown & total elapsed time
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("Timer: 55s")).toBeInTheDocument();
    expect(screen.getByText("00:05")).toBeInTheDocument();

    // Advance remaining 55 seconds to trigger auto-advance to Q2
    act(() => {
      vi.advanceTimersByTime(55000);
    });
    expect(screen.getByText("Question 2 of 4")).toBeInTheDocument();
    expect(screen.getByText("Timer: 60s")).toBeInTheDocument();

    // Auto-advance through the remaining 3 questions (3 * 60s)
    for (let i = 0; i < 3; i++) {
      act(() => {
        vi.advanceTimersByTime(60000);
      });
    }

    expect(screen.getByText("Assessment Report Card")).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.getByText("1 / 4 Correct")).toBeInTheDocument();
    expect(screen.getByText("Correct")).toBeInTheDocument();
    expect(screen.getAllByText("Incorrect")).toHaveLength(3);
  });

  it("opens, clears, and closes the scratchpad notepad", () => {
    render(<AptitudeView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Begin Practice Session/i }));
    expect(screen.queryByText("Scratchpad")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Notepad/i }));
    expect(screen.getByText("Scratchpad")).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText("Use this space for formulas...");
    fireEvent.change(textarea, { target: { value: "72 * 5/18 = 20 m/s" } });
    expect(textarea).toHaveValue("72 * 5/18 = 20 m/s");

    fireEvent.click(screen.getByRole("button", { name: /Clear Notes/i }));
    expect(textarea).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Scratchpad")).not.toBeInTheDocument();
  });

  it("persists quiz attempt history to localStorage and preserves prior attempts", () => {
    const existingAttempt = {
      category: "Logical Reasoning",
      mode: "practice",
      score: 4,
      total: 4,
      timeTaken: 45,
      date: "1/1/2026",
    };
    localStorage.setItem("prepos_aptitude_attempts", JSON.stringify([existingAttempt]));

    render(<AptitudeView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Data Interpretation/i }));
    fireEvent.click(screen.getByRole("button", { name: /Begin Practice Session/i }));

    fireEvent.click(screen.getByRole("button", { name: /0%/i }));
    fireEvent.click(screen.getByRole("button", { name: /Submit & Validate/i }));
    fireEvent.click(screen.getByRole("button", { name: /Finish Assessment/i }));

    // Newest attempt should be prepended before the existing saved attempt
    const saved = JSON.parse(localStorage.getItem("prepos_aptitude_attempts"));
    expect(saved).toHaveLength(2);
    expect(saved[0]).toMatchObject({
      category: "Data Interpretation",
      mode: "practice",
      score: 1,
      total: 1,
    });
    expect(saved[1]).toEqual(existingAttempt);
  });

  it("navigates back to setup from quiz/results and back to dashboard from setup", () => {
    const onBackToDashboard = vi.fn();
    render(<AptitudeView onBackToDashboard={onBackToDashboard} />);

    fireEvent.click(screen.getByRole("button", { name: /Begin Practice Session/i }));
    fireEvent.click(screen.getByRole("button", { name: /Back to Setup/i }));
    expect(screen.getByText("Configure Assessment Plan")).toBeInTheDocument();
    expect(onBackToDashboard).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /Dashboard/i }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });
});
