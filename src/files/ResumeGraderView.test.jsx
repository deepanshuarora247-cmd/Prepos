import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import ResumeGraderView from "./ResumeGraderView.jsx";

describe("ResumeGraderView", () => {
  it("renders Review Form tab by default and handles Dashboard back callback", () => {
    const onBackToDashboard = vi.fn();
    render(<ResumeGraderView onBackToDashboard={onBackToDashboard} />);

    expect(screen.getByText("Resume Grader & ATS")).toBeInTheDocument();
    expect(screen.getByText("Technical Interview Resume Review")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Dashboard" })[0]);
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });

  it("switches to Resume Builder tab, loads preset templates, and edits header, contact, summary, and skills", () => {
    render(<ResumeGraderView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Resume Builder" }));

    expect(screen.getByText("FAANG Tech Resume Template")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Deepanshu Arora")).toBeInTheDocument();

    // Switch template to Backend & Infrastructure
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "backend" } });
    expect(screen.getByDisplayValue("Priya V. Patel")).toBeInTheDocument();
    expect(screen.getByDisplayValue("AWS Infrastructure")).toBeInTheDocument();

    // Edit header, contact, summary, and skills
    fireEvent.change(screen.getByDisplayValue("Priya V. Patel"), { target: { value: "Alex Rivera" } });
    expect(screen.getByDisplayValue("Alex Rivera")).toBeInTheDocument();

    fireEvent.change(screen.getByDisplayValue("priya.patel@example.com"), { target: { value: "alex@example.com" } });
    expect(screen.getByDisplayValue("alex@example.com")).toBeInTheDocument();

    const summaryArea = screen.getByDisplayValue("Distributed Systems & Infrastructure Backend Engineer", { exact: false });
    fireEvent.change(summaryArea, { target: { value: "Updated principal systems summary." } });
    expect(summaryArea.value).toBe("Updated principal systems summary.");

    const languagesInput = screen.getByDisplayValue("Go, C++, Python, Rust, SQL");
    fireEvent.change(languagesInput, { target: { value: "Rust, Go, TypeScript" } });
    expect(languagesInput.value).toBe("Rust, Go, TypeScript");
  });

  it("edits experience entries, adds a bullet point, and removes a bullet point in Resume Builder", () => {
    const { container } = render(<ResumeGraderView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Resume Builder" }));

    fireEvent.change(screen.getByDisplayValue("Stripe"), { target: { value: "Databricks" } });
    expect(screen.getByDisplayValue("Databricks")).toBeInTheDocument();

    // Bullet textareas and trash buttons lack labels/roles, so query by CSS class
    const initialBulletsCount = container.querySelectorAll(".resume-bullet-textarea").length;
    fireEvent.click(screen.getAllByRole("button", { name: "Add bullet point" })[0]);

    expect(container.querySelectorAll(".resume-bullet-textarea")).toHaveLength(initialBulletsCount + 1);
    expect(screen.getByDisplayValue("New high-impact action achievement bullet point")).toBeInTheDocument();

    const bulletAreas = container.querySelectorAll(".resume-bullet-textarea");
    fireEvent.change(bulletAreas[0], { target: { value: "Led 100k QPS migration" } });
    expect(bulletAreas[0].value).toBe("Led 100k QPS migration");

    fireEvent.click(container.querySelectorAll(".resume-bullet-btn")[0]);
    expect(container.querySelectorAll(".resume-bullet-textarea")).toHaveLength(initialBulletsCount);
  });

  it("switches to ATS Grader tab, disables scan below 20 chars, and displays scan results when valid", () => {
    vi.useFakeTimers();
    render(<ResumeGraderView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "ATS Grader" }));

    const textarea = screen.getByPlaceholderText("Paste your resume content", { exact: false });
    const scanBtn = screen.getByRole("button", { name: "Scan Resume with ATS Engine" });

    // Scan button stays disabled until at least 20 characters are entered
    expect(scanBtn).toBeDisabled();
    fireEvent.change(textarea, { target: { value: "Too short text" } });
    expect(scanBtn).toBeDisabled();

    fireEvent.change(textarea, {
      target: { value: "Built distributed microservices with React, TypeScript, and Node.js at high scale." }
    });
    expect(scanBtn).not.toBeDisabled();

    // Start simulated ATS scan
    fireEvent.click(scanBtn);
    expect(screen.getByText("Parsing keywords, quantifying action verbs", { exact: false })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(850);
    });

    expect(screen.getByText("78")).toBeInTheDocument();
    expect(screen.getByText("Matched Key Skills (8)")).toBeInTheDocument();
    expect(screen.getByText("Missing Keywords (5)")).toBeInTheDocument();
    expect(screen.getByText("AI Bullet Point Impact Optimizer")).toBeInTheDocument();
  });

  it("triggers Grade Resume from Resume Builder into ATS Grader and awards 92 score for Kubernetes template", () => {
    vi.useFakeTimers();
    render(<ResumeGraderView onBackToDashboard={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Resume Builder" }));
    fireEvent.click(screen.getByRole("button", { name: "Grade Resume" }));

    // Switched to ATS Grader tab and auto-triggered scan after 50ms
    expect(screen.getByRole("button", { name: "Scan Resume with ATS Engine" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(screen.getByText("Parsing keywords, quantifying action verbs", { exact: false })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(850);
    });
    expect(screen.getByText("92")).toBeInTheDocument();
    expect(screen.getByText("Strong Candidate Profile")).toBeInTheDocument();
  });
});
