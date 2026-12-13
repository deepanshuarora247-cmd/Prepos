import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Pagination from "./Pagination.jsx";

describe("Pagination", () => {
  // Hide pagination completely when there are no pages to show
  it("returns null when totalPages is 0 or negative", () => {
    const { container, rerender } = render(
      <Pagination currentPage={1} totalPages={0} onPageChange={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<Pagination currentPage={1} totalPages={-2} onPageChange={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  // Show every page button when totalPages is 5 or fewer
  it("renders all page buttons without ellipsis when totalPages <= 5", () => {
    render(<Pagination currentPage={2} totalPages={4} onPageChange={vi.fn()} />);

    for (const page of ["1", "2", "3", "4"]) {
      expect(screen.getByRole("button", { name: page })).toBeInTheDocument();
    }
    expect(screen.queryByText("•••")).not.toBeInTheDocument();

    const activePageBtn = screen.getByRole("button", { name: "2" });
    expect(activePageBtn).toHaveClass("active");
    expect(activePageBtn).toHaveAttribute("aria-current", "page");
  });

  // Collapse middle pages with ellipsis ("•••") for larger page counts
  it("renders ellipsis correctly for large page counts across start, middle, and end", () => {
    const { rerender } = render(
      <Pagination currentPage={1} totalPages={10} onPageChange={vi.fn()} />
    );
    expect(screen.getAllByText("•••")).toHaveLength(1);
    for (const page of ["1", "2", "10"]) {
      expect(screen.getByRole("button", { name: page })).toBeInTheDocument();
    }

    rerender(<Pagination currentPage={5} totalPages={10} onPageChange={vi.fn()} />);
    expect(screen.getAllByText("•••")).toHaveLength(2);
    for (const page of ["1", "4", "5", "6", "10"]) {
      expect(screen.getByRole("button", { name: page })).toBeInTheDocument();
    }

    rerender(<Pagination currentPage={9} totalPages={10} onPageChange={vi.fn()} />);
    expect(screen.getAllByText("•••")).toHaveLength(1);
    for (const page of ["1", "8", "9", "10"]) {
      expect(screen.getByRole("button", { name: page })).toBeInTheDocument();
    }
  });

  // Show "Showing X–Y of Z" text when totalItems and itemsPerPage are provided
  it("displays accurate summary range including partial last page and totalItems === 0", () => {
    const { container, rerender } = render(
      <Pagination
        currentPage={2}
        totalPages={3}
        totalItems={12}
        itemsPerPage={5}
        itemLabel="questions"
        onPageChange={vi.fn()}
      />
    );
    // Summary numbers are split across <strong> tags, so read the summary container's full text
    const getSummary = () => container.querySelector(".pagination-summary");
    expect(getSummary()).toHaveTextContent("Showing 6–10 of 12 questions");

    rerender(<Pagination currentPage={3} totalPages={3} totalItems={12} itemsPerPage={5} onPageChange={vi.fn()} />);
    expect(getSummary()).toHaveTextContent("Showing 11–12 of 12 results");

    rerender(<Pagination currentPage={1} totalPages={1} totalItems={0} itemsPerPage={5} onPageChange={vi.fn()} />);
    expect(getSummary()).toHaveTextContent("Showing 0–0 of 0 results");

    // Omit summary when totalItems is not passed
    rerender(<Pagination currentPage={1} totalPages={2} onPageChange={vi.fn()} />);
    expect(getSummary()).not.toBeInTheDocument();
  });

  // Disable boundary buttons on the first and last pages
  it("disables First/Prev on page 1 and Next/Last on the last page", () => {
    const { rerender } = render(
      <Pagination currentPage={1} totalPages={5} onPageChange={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: "First page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Last page" })).toBeEnabled();

    rerender(<Pagination currentPage={5} totalPages={5} onPageChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "First page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Last page" })).toBeDisabled();
  });

  // Call onPageChange with the right page number for every navigation button
  it("invokes onPageChange with target page numbers from navigation and page buttons", () => {
    const onPageChange = vi.fn();
    render(<Pagination currentPage={3} totalPages={6} onPageChange={onPageChange} />);

    fireEvent.click(screen.getByRole("button", { name: "First page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Previous page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);

    fireEvent.click(screen.getByRole("button", { name: "4" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(4);

    fireEvent.click(screen.getByRole("button", { name: "Last page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(6);

    expect(onPageChange).toHaveBeenCalledTimes(5);
  });
});
