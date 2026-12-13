import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import ResumeReviewForm from "./ResumeReviewForm.jsx";
import { DRAFT_KEY } from "./resumeReviewHelpers.js";

describe("ResumeReviewForm", () => {
  // Submitting an empty or malformed form should show clear field-level errors
  it("validates required fields and format constraints for email, phone, summary, and portfolio on submit", () => {
    render(<ResumeReviewForm onNavigateBack={vi.fn()} />);

    const submitBtn = screen.getByRole("button", { name: "Submit for Full Resume Review" });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/Please correct 9 required fields/)).toBeInTheDocument();
    expect(screen.getByText("Full name is required")).toBeInTheDocument();
    expect(screen.getByText("Email address is required")).toBeInTheDocument();
    expect(screen.getByText("Phone number is required")).toBeInTheDocument();
    expect(screen.getByText("Location is required (e.g. 'San Francisco, CA' or 'Remote')")).toBeInTheDocument();
    expect(screen.getByText("Professional summary is required for ATS screening")).toBeInTheDocument();
    expect(screen.getByText("Institution / University is required")).toBeInTheDocument();
    expect(screen.getByText("Degree is required (e.g. B.S., M.S., B.Tech)")).toBeInTheDocument();
    expect(screen.getByText("Graduation year or expected date is required")).toBeInTheDocument();
    expect(screen.getByText("Please provide at least some technical skills or languages")).toBeInTheDocument();

    // Enter invalid email, phone, portfolio, and short summary
    fireEvent.change(screen.getByPlaceholderText("e.g. deepanshu@example.com"), {
      target: { value: "invalid-email" },
    });
    fireEvent.change(screen.getByPlaceholderText("e.g. +1 (555) 234-5678"), {
      target: { value: "123" },
    });
    const portfolioInput = screen.getByPlaceholderText("https://yourportfolio.dev");
    fireEvent.change(portfolioInput, { target: { value: "my-site.dev" } });
    fireEvent.change(
      screen.getByPlaceholderText(
        "Highlight your engineering expertise, key tech stacks, and high-impact career accomplishments..."
      ),
      { target: { value: "Too short" } }
    );

    fireEvent.click(submitBtn);
    // Optional portfolio field validates once blurred
    fireEvent.blur(portfolioInput);

    expect(
      screen.getByText("Please enter a valid email address (e.g., name@example.com)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Enter a valid phone number (at least 7 digits)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Portfolio link must start with http:// or https://")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Summary should be at least 25 characters for meaningful review")
    ).toBeInTheDocument();
  });

  // Filling sample data reaches 100%, and Reset Form respects the confirm dialog
  it("loads sample data, updates progress to 100%, and resets form with confirm dialog", () => {
    render(<ResumeReviewForm onNavigateBack={vi.fn()} />);

    // Default Target Role starts progress at 1/7 steps (14%)
    expect(screen.getByText("14% Completed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Fill Sample Data" }));
    expect(screen.getByText("Sample loaded!")).toBeInTheDocument();
    expect(screen.getByText("100% Completed")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. Deepanshu Arora")).toHaveValue("Deepanshu Arora");

    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    // Cancel reset keeps form values
    fireEvent.click(screen.getByRole("button", { name: "Reset Form" }));
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByPlaceholderText("e.g. Deepanshu Arora")).toHaveValue("Deepanshu Arora");

    // Confirm reset clears form & saved draft
    fireEvent.click(screen.getByRole("button", { name: "Reset Form" }));
    expect(screen.getByPlaceholderText("e.g. Deepanshu Arora")).toHaveValue("");
    expect(screen.getByText("14% Completed")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(DRAFT_KEY)).personal.fullName).toBe("");
  });

  // Add skills via button, Enter key, and suggested tags, then remove one
  it("adds and removes custom skill tags and suggested tags", () => {
    render(<ResumeReviewForm onNavigateBack={vi.fn()} />);

    const tagInput = screen.getByPlaceholderText(
      "Type a skill (e.g. WebSockets, OAuth2, Microservices)..."
    );

    fireEvent.change(tagInput, { target: { value: "WebSockets" } });
    fireEvent.click(screen.getByRole("button", { name: "Add Tag" }));
    expect(screen.getByTitle("Remove WebSockets")).toBeInTheDocument();
    expect(tagInput).toHaveValue("");

    fireEvent.change(tagInput, { target: { value: "OAuth2" } });
    fireEvent.keyDown(tagInput, { key: "Enter" });
    expect(screen.getByTitle("Remove OAuth2")).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Click to add React"));
    expect(screen.getByTitle("Remove React")).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Remove WebSockets"));
    expect(screen.queryByTitle("Remove WebSockets")).not.toBeInTheDocument();
  });

  // Add and remove repeatable sections (education, experience, bullets, projects, certs)
  it("adds and removes education, experience, bullets, projects, and certifications", () => {
    render(<ResumeReviewForm onNavigateBack={vi.fn()} />);

    // Education
    fireEvent.click(screen.getByRole("button", { name: "Add Another Education Entry" }));
    expect(screen.getByText("Education Entry #2")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
    expect(screen.queryByText("Education Entry #2")).not.toBeInTheDocument();

    // Experience & bullet points
    fireEvent.click(screen.getByRole("button", { name: "Add Another Experience Position" }));
    expect(screen.getByText("Experience Position #2")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove Role" })[1]);
    expect(screen.queryByText("Experience Position #2")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add Bullet Point" }));
    const deleteBulletBtns = screen.getAllByTitle("Delete bullet point");
    expect(deleteBulletBtns).toHaveLength(2);
    fireEvent.click(deleteBulletBtns[0]);
    expect(screen.queryByTitle("Delete bullet point")).not.toBeInTheDocument();

    // Projects
    fireEvent.click(screen.getByRole("button", { name: "Add Another Project" }));
    expect(screen.getByText("Project Entry #2")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove Project" })[1]);
    expect(screen.queryByText("Project Entry #2")).not.toBeInTheDocument();

    // Certifications
    fireEvent.click(screen.getByRole("button", { name: "Add Another Certification" }));
    expect(screen.getByText("Certification #2")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[1]);
    expect(screen.queryByText("Certification #2")).not.toBeInTheDocument();
  });

  // Reject unsupported extensions / >5MB files, and preview + remove valid files
  it("validates resume file extension and 5MB size limit, and previews valid uploads", async () => {
    const { container } = render(<ResumeReviewForm onNavigateBack={vi.fn()} />);
    // Hidden <input type="file"> has no label or role, so query it directly
    const fileInput = container.querySelector('input[type="file"]');

    const badExtFile = new File(["binary"], "malware.exe", { type: "application/octet-stream" });
    fireEvent.change(fileInput, { target: { files: [badExtFile] } });
    expect(
      screen.getByText("Invalid format. Please upload a PDF, DOCX, DOC, or TXT file.")
    ).toBeInTheDocument();

    const oversizedFile = new File(["x"], "huge_resume.pdf", { type: "application/pdf" });
    Object.defineProperty(oversizedFile, "size", { value: 5 * 1024 * 1024 + 1 });
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(
      screen.getByText("File size exceeds 5MB limit. Please upload an optimized file.")
    ).toBeInTheDocument();

    const validFile = new File(["Senior React Engineer with TypeScript experience"], "resume.txt", {
      type: "text/plain",
    });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByText("resume.txt")).toBeInTheDocument();
    expect(screen.getByText("Ready for parsing")).toBeInTheDocument();

    fireEvent.click(screen.getByTitle("Remove attached file"));
    expect(screen.queryByText("resume.txt")).not.toBeInTheDocument();
  });

  // Submit valid form -> loading animation -> ATS report -> back to editor & dashboard
  it("submits valid form with fallback client ATS report and returns to form editor", async () => {
    vi.useFakeTimers();
    const onNavigateBack = vi.fn();
    render(<ResumeReviewForm onNavigateBack={onNavigateBack} />);

    fireEvent.click(screen.getByRole("button", { name: "Fill Sample Data" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit for Full Resume Review" }));

    expect(screen.getByText("Analyzing Your Technical Profile")).toBeInTheDocument();

    // Advance past the 2.7s simulated ATS analysis timer
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2700);
    });

    expect(screen.getByText("ATS Readiness Report: Deepanshu Arora")).toBeInTheDocument();
    expect(screen.getByText("Overall ATS Match Score")).toBeInTheDocument();
    expect(screen.getByText(/Matched High-Impact Keywords/)).toBeInTheDocument();
    expect(screen.getByText("Section-by-Section ATS Audit")).toBeInTheDocument();
    expect(localStorage.getItem("prepos_latest_resume_review_v1")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Back to Form Editor" }));
    expect(screen.getByText("Technical Interview Resume Review")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(onNavigateBack).toHaveBeenCalledTimes(1);
  });
});
