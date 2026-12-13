import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CalendarModal from "./CalendarModal";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

describe("CalendarModal", () => {
  it("returns null when isOpen is false", () => {
    const { container } = render(<CalendarModal isOpen={false} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByText("Full Calendar")).not.toBeInTheDocument();
  });

  it("renders current month, year, weekday labels, and sidebar when open", () => {
    render(<CalendarModal isOpen={true} onClose={vi.fn()} />);

    const today = new Date();
    expect(screen.getByText("Full Calendar")).toBeInTheDocument();
    expect(screen.getByText(MONTH_NAMES[today.getMonth()])).toBeInTheDocument();
    expect(screen.getByText(String(today.getFullYear()))).toBeInTheDocument();
    for (const day of ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]) {
      expect(screen.getByText(day)).toBeInTheDocument();
    }
    expect(screen.getByText("Scheduled Sessions")).toBeInTheDocument();
  });

  it("navigates months and years using navigation buttons", () => {
    const { container } = render(<CalendarModal isOpen={true} onClose={vi.fn()} />);

    const today = new Date();
    const currentMonthIdx = today.getMonth();
    const currentYear = today.getFullYear();

    // Month arrow buttons contain icons only without accessible text
    const [prevMonthBtn, nextMonthBtn] = container.querySelectorAll(".cal-nav-btn");
    fireEvent.click(nextMonthBtn);
    expect(screen.getByText(MONTH_NAMES[(currentMonthIdx + 1) % 12])).toBeInTheDocument();

    fireEvent.click(prevMonthBtn);
    expect(screen.getByText(MONTH_NAMES[currentMonthIdx])).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "←" }));
    expect(screen.getByText(String(currentYear - 1))).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "→" }));
    expect(screen.getByText(String(currentYear))).toBeInTheDocument();
  });

  it("shows empty state when clicking a day with no scheduled events", () => {
    render(<CalendarModal isOpen={true} onClose={vi.fn()} />);

    // Previous year is outside the generated 120-day future window, so no generated events exist
    fireEvent.click(screen.getByRole("button", { name: "←" }));
    fireEvent.click(screen.getByRole("button", { name: "15" }));

    const today = new Date();
    const targetDate = new Date(today.getFullYear() - 1, today.getMonth(), 15);
    const expectedLabel = targetDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    expect(screen.getByText("No events scheduled for this day.")).toBeInTheDocument();
  });

  it("displays customEvents when selecting their date and merges with generated events", () => {
    const today = new Date();
    const prevYear = today.getFullYear() - 1;
    const monthStr = String(today.getMonth() + 1).padStart(2, "0");
    const customDateKey = `${prevYear}-${monthStr}-10`;

    const customEvents = {
      [customDateKey]: [
        {
          id: "custom-1",
          title: "Staff Frontend Loop",
          withWho: "Elena Vance",
          time: "1:15 PM",
          type: "Technical",
        },
      ],
    };

    const { container, rerender } = render(
      <CalendarModal isOpen={true} onClose={vi.fn()} customEvents={customEvents} />
    );

    // Navigate to previous year and click day 10
    fireEvent.click(screen.getByRole("button", { name: "←" }));
    fireEvent.click(screen.getByRole("button", { name: "10" }));

    expect(screen.getByText("Staff Frontend Loop")).toBeInTheDocument();
    expect(screen.getByText("Elena Vance")).toBeInTheDocument();
    expect(screen.getByText("EV")).toBeInTheDocument();
    expect(screen.getByText("Technical")).toBeInTheDocument();
    expect(screen.getByText(/1:15 PM/)).toBeInTheDocument();
    expect(screen.getByText("1 Event(s)")).toBeInTheDocument();

    // Navigate back to current year and merge a custom event onto a day that already has a generated event
    fireEvent.click(screen.getByRole("button", { name: "→" }));
    const eventCell = container.querySelector(".cal-day-cell.has-events");
    if (eventCell) {
      const dayNumber = eventCell.querySelector(".cal-day-cell-number").textContent.padStart(2, "0");
      const mergeDateKey = `${today.getFullYear()}-${monthStr}-${dayNumber}`;
      rerender(
        <CalendarModal
          isOpen={true}
          onClose={vi.fn()}
          customEvents={{
            [mergeDateKey]: [
              {
                id: "merged-custom",
                title: "Merged Custom Event",
                withWho: "Chris Paul",
                time: "6:00 PM",
                type: "Career",
              },
            ],
          }}
        />
      );
      fireEvent.click(screen.getByRole("button", { name: String(Number(dayNumber)) }));
      expect(screen.getByText("Merged Custom Event")).toBeInTheDocument();
      expect(container.querySelectorAll(".cal-event-card").length).toBeGreaterThanOrEqual(2);
    }
  });

  it("calls onClose when clicking close button or backdrop", () => {
    const onClose = vi.fn();
    const { container } = render(<CalendarModal isOpen={true} onClose={onClose} />);

    // Card, icon-only close button, and backdrop lack accessible text
    fireEvent.click(container.querySelector(".cal-modal-card"));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(container.querySelector(".cal-modal-close-btn"));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(container.querySelector(".cal-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
