import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import "./Pagination.css";

// Build the list of page numbers (and "..." gaps) to display
function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    const allPages = [];
    for (let page = 1; page <= totalPages; page += 1) allPages.push(page);
    return allPages;
  }

  const pages = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);
  // Show "..." when there is a gap after page 1 or before the last page
  if (currentPage > 3) pages.push("...");
  for (let page = windowStart; page <= windowEnd; page += 1) pages.push(page);
  if (currentPage < totalPages - 2) pages.push("...");
  pages.push(totalPages);
  return pages;
}

function PaginationNavButton({ page, disabled, label, onPageChange, children }) {
  return (
    <button type="button" onClick={() => onPageChange(page)} disabled={disabled} className="pagination-nav-btn" title={label} aria-label={label}>
      {children}
    </button>
  );
}

export default function Pagination({ currentPage, totalPages, onPageChange, totalItems, itemsPerPage = 5, itemLabel = "results" }) {
  if (totalPages <= 0) return null;

  // Calculate which item range (e.g. "Showing 1-5 of 11") is visible on this page
  let startItem = (currentPage - 1) * itemsPerPage + 1;
  if (totalItems === 0) startItem = 0;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  const pages = getPageNumbers(currentPage, totalPages);
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <div className="pagination-wrapper">
      <div className="pagination-info-group">
        {totalItems !== undefined && (
          <span className="pagination-summary">
            Showing <strong className="pagination-highlight">{startItem}</strong>–<strong className="pagination-highlight">{endItem}</strong> of{" "}
            <strong className="pagination-highlight">{totalItems}</strong> {itemLabel}
          </span>
        )}
      </div>
      <div className="pagination-controls-group">
        <PaginationNavButton page={1} disabled={isFirstPage} label="First page" onPageChange={onPageChange}>
          <ChevronsLeft className="h-3.5 w-3.5" />
        </PaginationNavButton>
        <PaginationNavButton page={currentPage - 1} disabled={isFirstPage} label="Previous page" onPageChange={onPageChange}>
          <ChevronLeft className="h-3.5 w-3.5" /><span className="pagination-nav-text">Prev</span>
        </PaginationNavButton>
        <div className="pagination-numbers-list">
          {pages.map((pageNumber, index) => {
            if (pageNumber === "...") return <span key={`dots-${index}`} className="pagination-dots">•••</span>;
            const isCurrentPage = pageNumber === currentPage;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                className={`pagination-page-num ${isCurrentPage ? "active" : ""}`}
                aria-current={isCurrentPage ? "page" : undefined}
              >{pageNumber}</button>
            );
          })}
        </div>
        <PaginationNavButton page={currentPage + 1} disabled={isLastPage} label="Next page" onPageChange={onPageChange}>
          <span className="pagination-nav-text">Next</span><ChevronRight className="h-3.5 w-3.5" />
        </PaginationNavButton>
        <PaginationNavButton page={totalPages} disabled={isLastPage} label="Last page" onPageChange={onPageChange}>
          <ChevronsRight className="h-3.5 w-3.5" />
        </PaginationNavButton>
      </div>
    </div>
  );
}
