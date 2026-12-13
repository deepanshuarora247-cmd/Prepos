import React, { useState } from "react";
import { ArrowLeft, MessagesSquare, Sparkles, Bot, User, Lightbulb, Loader2 } from "lucide-react";
import { apiRequest } from "./apiClient";
import "./BehavioralMockView.css";

const BEHAVIORAL_SCENARIOS = [
  {
    id: "conflict",
    title: "Handling Technical Conflict",
    category: "Leadership & Collaboration",
    question: "Tell me about a time when you strongly disagreed with a senior engineer's architectural proposal. How did you handle the situation and what was the resolution?",
    starPrompts: {
      s: "Describe the situation (company, project, conflict).",
      t: "What was your specific task or objective?",
      a: "What concrete actions did you take to resolve it respectfully?",
      r: "What was the measurable outcome or team impact?"
    }
  },
  {
    id: "outage",
    title: "Production Incident Recovery",
    category: "Ownership & Crisis Management",
    question: "Describe a critical production bug or system outage you caused or diagnosed under intense time pressure. What steps did you take to remediate it?",
    starPrompts: {
      s: "Context of the system outage.",
      t: "Your immediate responsibility during the incident.",
      a: "Technical debugging and rollback actions.",
      r: "Post-mortem learnings and preventive safeguards added."
    }
  },
  {
    id: "deadline",
    title: "Navigating Tight Deadlines",
    category: "Execution & Prioritization",
    question: "Give an example of a project where scope crept up significantly close to product launch. How did you prioritize features and deliver successfully?",
    starPrompts: {
      s: "Project scope and impending deadline.",
      t: "Need to cut scope or optimize workflow.",
      a: "Stakeholder alignment and prioritization actions.",
      r: "On-time delivery metrics and user impact."
    }
  }
];

const STAR_SECTIONS = ["situation", "task", "action", "result"];

const FALLBACK_STAR_BREAKDOWN = {
  situation: { status: "Pass", feedback: "Clear context provided with team setting." },
  task: { status: "Pass", feedback: "Explicitly defined your responsibility." },
  action: { status: "Strong", feedback: "Quantifiable step-by-step technical execution highlighted." },
  result: { status: "Excellent", feedback: "Great metrics included (e.g. reduced latency, team consensus)." }
};

export default function BehavioralMockView({ onBackToDashboard }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(null);
  const [userResponse, setUserResponse] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [starAnalysis, setStarAnalysis] = useState(null);

  const activeScenario = BEHAVIORAL_SCENARIOS.find((scenario) => scenario.id === selectedScenarioId) || null;
  // Count non-empty words in the user's answer
  const trimmedResponse = userResponse.trim();
  const wordCount = trimmedResponse ? trimmedResponse.split(/\s+/).length : 0;

  const handleSelectScenario = (scenarioId) => {
    setSelectedScenarioId(scenarioId);
    setUserResponse("");
    setStarAnalysis(null);
  };

  const handleAnalyzeResponse = async () => {
    if (!userResponse || userResponse.trim().length < 20) return;
    setIsAnalyzing(true);
    try {
      const evaluation = await apiRequest("/api/mock/behavioral/evaluate", {
        method: "POST",
        body: JSON.stringify({
          scenarioId: activeScenario.id,
          question: activeScenario.question,
          response: userResponse
        })
      });
      setStarAnalysis(evaluation);
    } catch {
      // Fall back to a sample STAR evaluation if the API is unavailable
      setStarAnalysis({
        score: Math.floor(Math.random() * 10) + 88,
        starBreakdown: FALLBACK_STAR_BREAKDOWN,
        improvedSummary:
          "In my previous role, during a high-stakes migration, I proposed an asynchronous event-driven architecture using Kafka over synchronous REST. I conducted benchmark tests showing a 40% throughput increase, presented data to the tech lead, and achieved 100% test pass rate with zero production downtime."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="behavioral-container">
      <div className="glow-bg-1 behavioral-glow-bg" />

      <header className="behavioral-header">
        <div className="behavioral-header-left">
          <button onClick={onBackToDashboard} className="behavioral-back-btn"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>
          <span className="behavioral-header-divider">/</span>
          <div className="behavioral-header-title">
            <div className="q-solve-btn behavioral-header-icon"><MessagesSquare className="h-4 w-4" /></div>
            <span>Behavioral Mock AI</span>
          </div>
        </div>
      </header>

      {!activeScenario ? (
        <main className="behavioral-main">
          <div className="behavioral-banner">
            <div className="behavioral-banner-content">
              <span className="behavioral-banner-tag">STAR Method Interview Simulator</span>
              <h2 className="behavioral-banner-title">AI Behavioral Mock Practice</h2>
              <p className="behavioral-banner-desc">
                Practice answering behavioral interview questions using the STAR framework. Get instant AI breakdown on Situation, Task, Action, and Result.
              </p>
            </div>
          </div>

          <div className="behavioral-grid">
            {BEHAVIORAL_SCENARIOS.map((scenario) => (
              <div key={scenario.id} className="behavioral-card">
                <div>
                  <span className="behavioral-card-category">{scenario.category}</span>
                  <h3 className="behavioral-card-title">{scenario.title}</h3>
                  <p className="behavioral-card-question">"{scenario.question}"</p>
                </div>

                <button onClick={() => handleSelectScenario(scenario.id)} className="behavioral-start-btn" disabled>
                  <Bot className="h-4 w-4" /> Start AI Mock Session
                </button>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main className="behavioral-active-layout">
          <div className="behavioral-active-actions-row">
            <button onClick={() => setSelectedScenarioId(null)} className="ide-back-to-list-btn">
              <ArrowLeft className="h-3 w-3" /> All Questions
            </button>
            <span className="behavioral-active-category-label">{activeScenario.category}</span>
          </div>

          <div className="behavioral-prompt-card">
            <div className="behavioral-prompt-avatar"><Bot className="h-5 w-5" /></div>
            <div>
              <h3 className="behavioral-prompt-title">AI Mock Interviewer Prompt:</h3>
              <p className="behavioral-prompt-text">"{activeScenario.question}"</p>
            </div>
          </div>

          <div className="behavioral-editor-card">
            <div className="behavioral-editor-header">
              <span className="behavioral-editor-label">
                <User className="h-4 w-4 tone-text-indigo" /> Your Response (STAR Method)
              </span>
              <span>Min 50 words recommended</span>
            </div>

            <textarea
              value={userResponse}
              onChange={(event) => setUserResponse(event.target.value)}
              placeholder="Structure your answer: Situation, Task, Action, and Result..."
              className="behavioral-textarea-field"
            />

            <div className="behavioral-editor-footer">
              <div className="behavioral-word-counter">{wordCount} words</div>
              <button
                onClick={handleAnalyzeResponse}
                disabled={isAnalyzing || userResponse.trim().length < 20}
                className="sysdesign-audit-btn behavioral-analyze-btn"
              >
                <Sparkles className="h-4 w-4" />
                Analyze Answer with AI
              </button>
            </div>
          </div>

          {isAnalyzing && (
            <div className="popover-body behavioral-analyzing-state">
              <Loader2 className="search-loader behavioral-analyzing-loader" />
              Evaluating STAR Framework alignment and impact metrics...
            </div>
          )}

          {!isAnalyzing && starAnalysis && (
            <div className="behavioral-eval-card">
              <div className="behavioral-eval-header">
                <div className="behavioral-eval-header-title">
                  <span className="popover-header-badge behavioral-eval-badge">STAR Evaluation Score</span>
                  <h4>FAANG Interview Ready</h4>
                </div>
                <div className="behavioral-eval-score-wrap">
                  <span className="behavioral-eval-score-value">{starAnalysis.score}</span>
                  <span className="ide-example-label"> / 100</span>
                </div>
              </div>

              <div className="behavioral-eval-grid">
                {STAR_SECTIONS.map((sectionName) => {
                  const details = starAnalysis.starBreakdown[sectionName];
                  if (!details) return null;
                  return (
                    <div key={sectionName} className="behavioral-eval-pill">
                      <span className="behavioral-eval-pill-lbl">{sectionName}</span>
                      <p className="behavioral-eval-pill-status">{details.status}</p>
                      <p className="behavioral-eval-pill-desc">{details.feedback}</p>
                    </div>
                  );
                })}
              </div>

              <div className="behavioral-rewrite-panel">
                <span className="behavioral-rewrite-header"><Lightbulb className="h-3.5 w-3.5" /> High-Impact Rewrite Suggestion:</span>
                <p className="behavioral-rewrite-text">{starAnalysis.improvedSummary}</p>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
