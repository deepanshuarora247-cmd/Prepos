import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import SystemDesignView from "./SystemDesignView";

describe("SystemDesignView", () => {
  it("renders initial topic details, requirements, and default architecture nodes", () => {
    render(<SystemDesignView onBackToDashboard={vi.fn()} />);

    expect(screen.getByText("System Design Studio")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Design TinyURL / Bit.ly" })).toBeInTheDocument();
    expect(screen.getByText("100M DAU")).toBeInTheDocument();
    expect(screen.getByText("10,000 QPS")).toBeInTheDocument();
    expect(screen.getByText("Functional Requirements")).toBeInTheDocument();
    expect(screen.getByText("Non-Functional & SLA Requirements")).toBeInTheDocument();
    expect(screen.getByText("Active Architecture Nodes (5)")).toBeInTheDocument();
  });

  it("switches topics from dropdown and resets nodes and previous review", async () => {
    render(<SystemDesignView onBackToDashboard={vi.fn()} />);

    // Run a fallback audit first to verify switching topics clears old results
    fireEvent.click(screen.getByRole("button", { name: /Audit Architecture/i }));
    await waitFor(() => {
      expect(screen.getByText("AI Audit Result")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Design TinyURL / Bit.ly" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Design Distributed Rate Limiter (Medium)" })
    );

    expect(
      screen.getByRole("heading", { name: "Design Distributed Rate Limiter" })
    ).toBeInTheDocument();
    expect(screen.getByText("500M Requests/Day")).toBeInTheDocument();
    expect(screen.getByText("100,000 QPS")).toBeInTheDocument();
    expect(screen.getByText("Active Architecture Nodes (3)")).toBeInTheDocument();
    expect(screen.queryByText("AI Audit Result")).not.toBeInTheDocument();
  });

  it("adds and removes architecture nodes and updates active node count", () => {
    const { container } = render(<SystemDesignView onBackToDashboard={vi.fn()} />);

    expect(screen.getByText("Active Architecture Nodes (5)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Redis Cache/i }));
    expect(screen.getByText("Active Architecture Nodes (6)")).toBeInTheDocument();
    expect(screen.getByText("Redis Replica Node")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /DB Replica/i }));
    expect(screen.getByText("Active Architecture Nodes (7)")).toBeInTheDocument();
    expect(screen.getByText("Database Read Replica")).toBeInTheDocument();

    // Node delete buttons only render a trash icon with no accessible text
    for (let i = 0; i < 7; i++) {
      const deleteButtons = container.querySelectorAll(".sysdesign-node-delete-btn");
      fireEvent.click(deleteButtons[0]);
    }
    expect(screen.getByText("Active Architecture Nodes (0)")).toBeInTheDocument();
  });

  it("disables Audit Architecture while evaluation is in flight", async () => {
    // Hold the fetch promise open so we can verify the loading/disabled state
    let resolveFetch;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            resolveFetch = resolve;
          })
      )
    );

    render(<SystemDesignView onBackToDashboard={vi.fn()} />);
    const auditBtn = screen.getByRole("button", { name: /Audit Architecture/i });
    expect(auditBtn).toBeEnabled();

    fireEvent.click(auditBtn);
    expect(auditBtn).toBeDisabled();
    expect(
      screen.getByText(/Running AI System Audit against FAANG SLA benchmarks/i)
    ).toBeInTheDocument();

    resolveFetch({
      ok: true,
      json: async () => ({
        score: 95,
        tier: "FAANG Staff Ready",
        strengths: ["Custom API strength"],
        improvements: ["Custom API improvement"],
      }),
    });

    await waitFor(() => {
      expect(screen.getByText("FAANG Staff Ready")).toBeInTheDocument();
      expect(screen.getByText("95")).toBeInTheDocument();
    });
    expect(auditBtn).toBeEnabled();
  });

  it("produces fallback review with score 45 for <3 components and 74/88 for >=3 and >5 components", async () => {
    const { container } = render(<SystemDesignView onBackToDashboard={vi.fn()} />);

    // Default TinyURL has 5 nodes (including a service node) -> score 74
    fireEvent.click(screen.getByRole("button", { name: /Audit Architecture/i }));
    await waitFor(() => {
      expect(screen.getByText("74")).toBeInTheDocument();
    });
    expect(screen.getByText("Minimal Viable (SLA Gaps)")).toBeInTheDocument();
    expect(screen.getByText("Kafka decouples write fanout bursts asynchronously.")).toBeInTheDocument();
    expect(screen.getByText("Key Architectural Strengths:")).toBeInTheDocument();
    expect(screen.getByText("Recommended Enhancements:")).toBeInTheDocument();

    // Add 1 node (> 5 components = 6) -> score 88, Production Resilient
    fireEvent.click(screen.getByRole("button", { name: /Kafka Queue/i }));
    fireEvent.click(screen.getByRole("button", { name: /Audit Architecture/i }));
    await waitFor(() => {
      expect(screen.getByText("88")).toBeInTheDocument();
    });
    expect(screen.getByText("Production Resilient (High Availability)")).toBeInTheDocument();

    // Remove nodes from the end down to 2 (< 3 components, no service node) -> score 45
    for (let i = 0; i < 4; i++) {
      const deleteButtons = container.querySelectorAll(".sysdesign-node-delete-btn");
      fireEvent.click(deleteButtons[deleteButtons.length - 1]);
    }
    expect(screen.getByText("Active Architecture Nodes (2)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Audit Architecture/i }));
    await waitFor(() => {
      expect(screen.getByText("45")).toBeInTheDocument();
    });
    expect(screen.getByText("Minimal Viable (SLA Gaps)")).toBeInTheDocument();
    expect(
      screen.getByText("Direct load routing via entry load balancer/gateway works.")
    ).toBeInTheDocument();
  });

  it("calls onBackToDashboard when Dashboard button is clicked", () => {
    const onBackToDashboard = vi.fn();
    render(<SystemDesignView onBackToDashboard={onBackToDashboard} />);

    fireEvent.click(screen.getByRole("button", { name: /Dashboard/i }));
    expect(onBackToDashboard).toHaveBeenCalledTimes(1);
  });
});
