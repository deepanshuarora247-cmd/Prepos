import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import CoursePlayerView from "./CoursePlayerView.jsx";

const STORAGE_KEY = "prepos_course_progress_v1";

const MOCK_MULTI_MODULE_COURSE = [
  {
    id: "custom-course",
    title: "Full-Stack Interview Blueprint",
    instructor: "Staff Engineer",
    instructorRole: "Tech Lead",
    modules: [
      {
        id: "m1",
        title: "Module 1: Frontend Foundations",
        lessons: [
          {
            id: "l1",
            title: "React Fiber & Reconciliation",
            duration: "15 min",
            summary: "How React schedules and commits updates.",
            videoUrl: "https://www.youtube.com/embed/demo1",
            sampleMp4: "https://example.com/v1.mp4",
            transcript: "Fiber transcript text.",
            theory: "### Fiber Notes",
            quiz: {
              question: "What does React Fiber enable?",
              options: ["Incremental rendering", "Direct SQL queries"],
              correctIndex: 0,
              explanation: "Fiber splits rendering into interruptible units of work.",
            },
          },
        ],
      },
      {
        id: "m2",
        title: "Module 2: Backend Scaling",
        lessons: [
          {
            id: "l2",
            title: "Consistent Hashing Rings",
            duration: "20 min",
            summary: "Distribute cache keys with minimal remapping.",
            videoUrl: "https://www.youtube.com/embed/demo2",
            sampleMp4: "https://example.com/v2.mp4",
            transcript: "Consistent hashing transcript.",
            theory: "### Consistent Hashing Notes",
            quiz: {
              question: "Why use virtual nodes in consistent hashing?",
              options: ["More uniform key distribution", "Slower lookups"],
              correctIndex: 0,
              explanation: "Virtual nodes balance load evenly across servers.",
            },
          },
        ],
      },
    ],
  },
];

const renderPlayer = (courseId = "dsa-deep-dive", onBack = vi.fn()) =>
  render(<CoursePlayerView courseId={courseId} onBackToCourses={onBack} />);

describe("CoursePlayerView", () => {
  let warnSpy;

  beforeEach(() => {
    // Silence expected fallback warning when fetch is mocked to fail
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  // Loading spinner followed by fallback course data when fetch rejects
  it("shows loading state initially and falls back to local course data when fetch fails", async () => {
    renderPlayer();

    expect(screen.getByText("Loading player...")).toBeInTheDocument();

    expect(
      await screen.findByRole("heading", { name: "Data Structures & Algorithms Deep Dive" })
    ).toBeInTheDocument();
    expect(screen.getByText("Ex-Google Staff Engineer")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Fixed vs Dynamic Window Patterns" })).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(warnSpy).toHaveBeenCalled();
  });

  // Header Back to Catalog button
  it("calls onBackToCourses when Back to Catalog is clicked", async () => {
    const onBackToCourses = vi.fn();
    renderPlayer("dsa-deep-dive", onBackToCourses);

    fireEvent.click(await screen.findByRole("button", { name: "Back to Catalog" }));
    expect(onBackToCourses).toHaveBeenCalledTimes(1);
  });

  // Syllabus navigation across modules using a mocked multi-module API response
  it("switches lessons and modules from the syllabus sidebar", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => MOCK_MULTI_MODULE_COURSE,
      })
    );

    renderPlayer("custom-course");

    expect(await screen.findByRole("heading", { name: "React Fiber & Reconciliation" })).toBeInTheDocument();
    // Target the active module badge since the title also appears in the sidebar
    expect(screen.getByText("Module 1: Frontend Foundations", { selector: ".player-module-badge" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Consistent Hashing Rings/ }));

    expect(screen.getByRole("heading", { name: "Consistent Hashing Rings" })).toBeInTheDocument();
    expect(screen.getByText("Module 2: Backend Scaling", { selector: ".player-module-badge" })).toBeInTheDocument();
  });

  // Marking lessons complete updates progress percentage and saves to localStorage
  it("marks lessons complete, updates progress percentage, and persists to localStorage", async () => {
    renderPlayer();
    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });

    fireEvent.click(screen.getByRole("button", { name: "Mark as Watched" }));

    expect(screen.getByRole("button", { name: "Completed" })).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))["dsa-deep-dive"]).toEqual(["les-1-1"]);

    // Complete second lesson to reach 100%
    fireEvent.click(screen.getByRole("button", { name: /Fruit Into Baskets/ }));
    fireEvent.click(screen.getByRole("button", { name: "Mark as Watched" }));

    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))["dsa-deep-dive"]).toEqual(["les-1-1", "les-1-2"]);
  });

  // Restoring saved progress from localStorage on initial render
  it("restores saved progress from localStorage on mount", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ "dsa-deep-dive": ["les-1-1"] }));
    renderPlayer();

    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Completed" })).toBeInTheDocument();
  });

  // HTML5 video controls (play/pause, mute, speed) and switching to YouTube embed
  it("toggles between HTML5 Player and YouTube embed and supports play, mute, and speed controls", async () => {
    const { container } = renderPlayer();
    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });

    // <video> has no ARIA role, so query the tag directly
    const videoEl = container.querySelector("video");
    expect(videoEl).toBeInTheDocument();

    // Play and mute buttons only render icons without text labels
    const [playBtn, muteBtn] = container.querySelectorAll(".player-ctrl-btn");
    await act(async () => {
      fireEvent.click(playBtn);
    });
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);

    fireEvent.click(playBtn);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);

    fireEvent.click(muteBtn);
    expect(videoEl.muted).toBe(true);
    fireEvent.click(muteBtn);
    expect(videoEl.muted).toBe(false);

    const speedBtn = screen.getByRole("button", { name: "1.5x" });
    fireEvent.click(speedBtn);
    expect(videoEl.playbackRate).toBe(1.5);
    expect(speedBtn).toHaveClass("active-speed");

    fireEvent.click(screen.getByRole("button", { name: "YouTube (Embed)" }));
    const iframe = screen.getByTitle("Fixed vs Dynamic Window Patterns");
    expect(iframe.tagName).toBe("IFRAME");
    expect(iframe).toHaveAttribute("src", "https://www.youtube.com/embed/GcT7V3L4DG4");
  });

  // Notes & Code Snippets tab
  it("switches to Notes & Code Snippets tab and displays lesson theory", async () => {
    renderPlayer();
    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });

    fireEvent.click(screen.getByRole("button", { name: "Notes & Code Snippets" }));

    expect(screen.getByText(/Sliding Window Strategy/)).toBeInTheDocument();
    expect(screen.getByText(/function maxSubarraySum/)).toBeInTheDocument();
  });

  // Knowledge Quiz tab: disabled submit initially, wrong answer keeps 0%, right answer completes lesson
  it("handles Knowledge Quiz option selection and displays wrong vs correct feedback", async () => {
    const { container } = renderPlayer();
    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });

    fireEvent.click(screen.getByRole("button", { name: "API Knowledge Quiz" }));

    const submitBtn = screen.getByRole("button", { name: "Submit Answer" });
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /It reduces space complexity to O\(1\)/ }));
    expect(submitBtn).toBeEnabled();
    fireEvent.click(submitBtn);

    expect(screen.getByText("Incorrect")).toBeInTheDocument();
    // Check CSS state class on the feedback banner
    expect(container.querySelector(".player-quiz-feedback")).toHaveClass("wrong");
    expect(screen.getByText("0%")).toBeInTheDocument();

    // Switch to lesson 2 and submit the correct option
    fireEvent.click(screen.getByRole("button", { name: /Fruit Into Baskets/ }));
    fireEvent.click(screen.getByRole("button", { name: /When the number of unique elements exceeds K/ }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Answer" }));

    expect(screen.getByText("Correct!")).toBeInTheDocument();
    expect(container.querySelector(".player-quiz-feedback")).toHaveClass("correct");
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  // AI Course Tutor tab: ignores blank input, shows loading state, then appends assistant reply
  it("sends AI Course Tutor messages and displays fallback assistant response", async () => {
    renderPlayer();
    await screen.findByRole("heading", { name: "Fixed vs Dynamic Window Patterns" });

    fireEvent.click(screen.getByRole("button", { name: "AI Course Tutor" }));
    expect(screen.getByText(/I am your AI Masterclass Tutor/)).toBeInTheDocument();

    const input = screen.getByPlaceholderText("Ask the AI Masterclass Tutor...");
    vi.useFakeTimers();

    // Blank input should not trigger a message
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.queryByText("Thinking...")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Explain sliding window" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(screen.getByText("Explain sliding window")).toBeInTheDocument();
    expect(screen.getByText("Thinking...")).toBeInTheDocument();
    expect(input).toHaveValue("");

    await act(async () => {
      vi.advanceTimersByTime(900);
    });

    expect(screen.queryByText("Thinking...")).not.toBeInTheDocument();
    expect(screen.getByText(/Great question! In distributed web architectures/)).toBeInTheDocument();
  });

  // Certificate modal appears only at 100% completion and can be opened/closed
  it("opens and closes the Certificate modal when course progress reaches 100%", async () => {
    renderPlayer("system-design-master");
    await screen.findByRole("heading", { name: "System Design & Distributed Architectures" });

    expect(screen.queryByRole("button", { name: "Certificate" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mark as Watched" }));
    fireEvent.click(screen.getByRole("button", { name: "Certificate" }));

    expect(screen.getByRole("heading", { name: "Certificate of Completion" })).toBeInTheDocument();
    expect(screen.getByText("Deepanshu Arora")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close Certificate" }));
    expect(screen.queryByRole("heading", { name: "Certificate of Completion" })).not.toBeInTheDocument();
  });
});
