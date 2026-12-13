import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import SettingsModal from "./SettingsModal.jsx";

const STORAGE_KEY = "prepos_user_settings_v1";

function renderModal(props = {}) {
  return render(<SettingsModal isOpen={true} onClose={vi.fn()} {...props} />);
}

describe("SettingsModal", () => {
  it("returns null when isOpen is false", () => {
    const { container } = renderModal({ isOpen: false });
    expect(container.firstChild).toBeNull();
  });

  it("loads saved settings from localStorage and falls back cleanly on invalid JSON", () => {
    // Corrupted JSON falls back to default 13px font size
    localStorage.setItem(STORAGE_KEY, "invalid-json{{{");
    const { unmount } = renderModal();
    expect(screen.getByText("Live Editor Preview (13px)")).toBeInTheDocument();
    unmount();

    // Valid stored settings hydrate the modal inputs
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ editorFontSize: "16px", defaultLanguage: "python" }));
    renderModal();
    expect(screen.getByText("Live Editor Preview (16px)")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Python 3.11")).toBeInTheDocument();
  });

  it("updates editor settings, live preview fontSize, localStorage, and dispatches storage event", () => {
    const storageListener = vi.fn();
    window.addEventListener("storage", storageListener);

    renderModal();

    const [languageSelect, fontSizeSelect] = screen.getAllByRole("combobox");
    fireEvent.change(languageSelect, { target: { value: "cpp" } });
    fireEvent.change(fontSizeSelect, { target: { value: "16px" } });

    expect(screen.getByText("Live Editor Preview (16px)")).toBeInTheDocument();
    expect(screen.getByText("// Live syntax size test", { exact: false }).style.fontSize).toBe("16px");

    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored.defaultLanguage).toBe("cpp");
    expect(stored.editorFontSize).toBe("16px");
    expect(stored.autoCloseBrackets).toBe(false);
    expect(storageListener).toHaveBeenCalled();

    window.removeEventListener("storage", storageListener);
  });

  it("switches to Prep Targets and Audio & Alerts tabs and updates settings", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Prep Targets" }));
    fireEvent.change(screen.getAllByRole("combobox")[0], { target: { value: "Google" } });
    fireEvent.click(screen.getByRole("button", { name: "8 Problems" }));
    fireEvent.click(screen.getByRole("button", { name: "60 Days Goal" }));

    expect(screen.getByRole("button", { name: "8 Problems" })).toHaveClass("active-cyan");
    expect(screen.getByRole("button", { name: "60 Days Goal" })).toHaveClass("active-amber");

    fireEvent.click(screen.getByRole("button", { name: "Audio & Alerts" }));
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).not.toBeChecked();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored.targetCompany).toBe("Google");
    expect(stored.dailyQuestionTarget).toBe(8);
    expect(stored.streakMilestoneTarget).toBe(60);
    expect(stored.soundEffects).toBe(false);
  });

  it("exports backup JSON and resets local progress when confirmed in Data & Storage tab", () => {
    localStorage.setItem("prepos_course_progress_v1", JSON.stringify({ lesson1: true }));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const confirmSpy = vi.spyOn(window, "confirm");
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: "Data & Storage" }));
    // Export settings backup file
    fireEvent.click(screen.getByRole("button", { name: "Export Backup (JSON)" }));
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Data backup downloaded!")).toBeInTheDocument();

    // Canceling confirm keeps local progress intact
    confirmSpy.mockReturnValueOnce(false);
    fireEvent.click(screen.getByRole("button", { name: "Reset Local Progress" }));
    expect(localStorage.getItem("prepos_course_progress_v1")).not.toBeNull();

    // Accepting confirm clears local progress
    confirmSpy.mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: "Reset Local Progress" }));
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem("prepos_course_progress_v1")).toBeNull();
    expect(screen.getByText("Progress cache cleared!")).toBeInTheDocument();
  });

  it("saves settings and closes after 900ms on Save & Apply, and closes on Cancel/close/backdrop", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { container } = renderModal({ onClose });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Backdrop and icon-only close button lack accessible names/roles, so query by CSS class
    fireEvent.click(container.querySelector(".settings-modal-close-btn"));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(container.querySelector(".settings-modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(3);

    fireEvent.click(screen.getByRole("button", { name: "Save & Apply" }));
    expect(screen.getByText("Settings saved successfully!")).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    act(() => vi.advanceTimersByTime(900));
    expect(onClose).toHaveBeenCalledTimes(4);
  });
});
