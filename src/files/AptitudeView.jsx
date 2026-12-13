import React, { useState, useEffect } from "react";
import {
  ArrowLeft, Brain, CheckCircle2, Sparkles, Clock, Play, BookOpen, Calculator, ChevronRight, Bookmark
} from "lucide-react";
import { apiRequest } from "./apiClient";
import "./AptitudeView.css";

const APTITUDE_QUESTIONS = [
  {
    id: 1,
    category: "Quantitative Ability",
    question: "A train running at 72 km/hr crosses a platform 160m long in 18 seconds. What is the length of the train in meters?",
    options: ["200m", "240m", "180m", "320m"],
    correctIndex: 0,
    explanation: "Speed in m/s = 72 * (5/18) = 20 m/s. Total distance crossed in 18s = 20 * 18 = 360m. Train length = Total distance - Platform length = 360 - 160 = 200m."
  },
  {
    id: 2,
    category: "Quantitative Ability",
    question: "A and B can complete a project in 15 days and 10 days respectively. They started the work together but A left after 2 days. In how many days will B finish the remaining work?",
    options: ["6 days", "6 2/3 days", "7 days", "8 days"],
    correctIndex: 1,
    explanation: "A's 1-day work = 1/15, B's 1-day work = 1/10.\nCombined 1-day work = 1/15 + 1/10 = 5/30 = 1/6.\nWork done in 2 days = 2 * (1/6) = 1/3.\nRemaining work = 1 - 1/3 = 2/3.\nTime taken by B to finish = (2/3) / (1/10) = 20/3 = 6 2/3 days."
  },
  {
    id: 3,
    category: "Quantitative Ability",
    question: "A bag contains 4 white, 5 red, and 6 blue balls. Three balls are drawn at random. What is the probability that they are of different colors?",
    options: ["24/91", "20/91", "12/91", "4/7"],
    correctIndex: 0,
    explanation: "Total balls = 4 + 5 + 6 = 15.\nTotal ways to choose 3 balls = 15C3 = (15 * 14 * 13) / (3 * 2 * 1) = 455.\nWays to draw one of each color = 4 * 5 * 6 = 120.\nProbability = 120 / 455 = 24 / 91."
  },
  {
    id: 4,
    category: "Quantitative Ability",
    question: "A dealer sells an item at a profit of 20%. If he had bought it at 10% less and sold it for $18 less, he would have gained 25%. What is the cost price of the item?",
    options: ["$200", "$240", "$280", "$320"],
    correctIndex: 1,
    explanation: "Let original CP = 100x. Original SP = 120x.\nNew CP = 90x.\nNew SP at 25% profit = 90x * 1.25 = 112.5x.\nDifference in SP = 120x - 112.5x = 7.5x.\nGiven 7.5x = $18 => x = 2.4.\nOriginal CP = 100x = 100 * 2.4 = $240."
  },
  {
    id: 5,
    category: "Logical Reasoning",
    question: "Find the next term in the sequence: 3, 7, 15, 31, 63, ?",
    options: ["127", "125", "128", "129"],
    correctIndex: 0,
    explanation: "The pattern is (x * 2) + 1. Specifically:\n7 = (3 * 2) + 1\n15 = (7 * 2) + 1\n31 = (15 * 2) + 1\n63 = (31 * 2) + 1\nNext term = (63 * 2) + 1 = 127."
  },
  {
    id: 6,
    category: "Logical Reasoning",
    question: "Pointing to a photograph, Rohit said, 'She is the mother of my father's only granddaughter'. How is the woman in the photograph related to Rohit?",
    options: ["Sister", "Mother", "Wife", "Aunt"],
    correctIndex: 2,
    explanation: "Rohit's father's only granddaughter refers to Rohit's daughter (assuming Rohit is an only son). The mother of Rohit's daughter is Rohit's wife."
  },
  {
    id: 7,
    category: "Logical Reasoning",
    question: "Statements:\nI. All mangoes are golden.\nII. No golden things are sour.\n\nConclusions:\n1. No mangoes are sour.\n2. Some golden things are mangoes.",
    options: ["Only conclusion 1 follows", "Only conclusion 2 follows", "Both conclusions 1 and 2 follow", "Neither conclusion follows"],
    correctIndex: 2,
    explanation: "All mangoes are subset of golden. No golden is sour, so no mango can be sour. Thus, conclusion 1 follows. Since all mangoes are golden, some golden items must be mangoes. Thus, conclusion 2 also follows."
  },
  {
    id: 8,
    category: "Logical Reasoning",
    question: "If in a certain code language, STABLE is coded as TUBCMF, how is TARGET written in that code?",
    options: ["UDUIHV", "UBSHFU", "UBUHFS", "UCSHGU"],
    correctIndex: 1,
    explanation: "The coding pattern is +1 for each letter:\nS(+1)->T, T(+1)->U, A(+1)->B, B(+1)->C, L(+1)->M, E(+1)->F.\nApplying this to TARGET:\nT(+1)->U, A(+1)->B, R(+1)->S, G(+1)->H, E(+1)->F, T(+1)->U.\nResult = UBSHFU."
  },
  {
    id: 9,
    category: "Data Interpretation",
    question: "If a company's revenue increased by 25% in Year 1 and decreased by 20% in Year 2, what is the net percentage change in revenue over 2 years?",
    options: ["0%", "+5%", "-5%", "+2%"],
    correctIndex: 0,
    explanation: "Let original revenue = 100.\nYear 1 revenue = 100 * 1.25 = 125.\nYear 2 revenue = 125 * 0.80 = 100.\nNet change = 0%."
  }
];

const CATEGORIES = [
  { id: "All", label: "All Topics Combined", desc: "Comprehensive mix of quant, logic, and metrics" },
  { id: "Quantitative Ability", label: "Quantitative Ability", desc: "Speed, work time, ratios, profit calculations" },
  { id: "Logical Reasoning", label: "Logical Reasoning", desc: "Sequences, relations, syllogisms, and patterns" },
  { id: "Data Interpretation", label: "Data Interpretation", desc: "Pie charts, business growth tables, graphs" }
];

const ATTEMPTS_KEY = "prepos_aptitude_attempts";

function formatTime(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function AptitudeView({ onBackToDashboard }) {
  const [viewState, setViewState] = useState("dashboard");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [quizMode, setQuizMode] = useState("practice");
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [flagged, setFlagged] = useState([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timeSpent, setTimeSpent] = useState(0);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadText, setScratchpadText] = useState("");
  const [attempts, setAttempts] = useState([]);

  // Save attempt history to React state and localStorage
  const saveAttempts = (updatedAttempts) => {
    setAttempts(updatedAttempts);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updatedAttempts));
  };

  // Load saved attempts from localStorage, then sync from API
  useEffect(() => {
    try {
      const saved = localStorage.getItem(ATTEMPTS_KEY);
      if (saved) setAttempts(JSON.parse(saved));
    } catch (error) {}
    apiRequest("/api/aptitude/attempts")
      .then((data) => { if (Array.isArray(data.attempts) && data.attempts.length > 0) saveAttempts(data.attempts); })
      .catch(() => {});
  }, []);

  const questions = APTITUDE_QUESTIONS.filter((question) => selectedCategory === "All" || question.category === selectedCategory);
  const currentQuestion = questions[questionIndex] || null;
  const correctCount = questions.filter((question) => answers[question.id] === question.correctIndex).length;
  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  // Track total elapsed seconds while the quiz is active
  useEffect(() => {
    if (viewState !== "quiz") return;
    const timerId = setInterval(() => setTimeSpent((prevSeconds) => prevSeconds + 1), 1000);
    return () => clearInterval(timerId);
  }, [viewState]);

  // Reset and run the 60-second countdown per question in timed test mode
  useEffect(() => {
    if (viewState !== "quiz" || quizMode !== "test") return;
    setTimeLeft(60);
    const timerId = setInterval(() => setTimeLeft((prevSeconds) => (prevSeconds <= 1 ? 0 : prevSeconds - 1)), 1000);
    return () => clearInterval(timerId);
  }, [viewState, questionIndex, quizMode, questions.length]);

  useEffect(() => {
    if (viewState === "quiz" && quizMode === "test" && timeLeft === 0) nextQuestion();
  }, [timeLeft, viewState, quizMode]);

  const startQuiz = () => {
    setAnswers({});
    setSubmitted({});
    setQuestionIndex(0);
    setFlagged([]);
    setTimeSpent(0);
    setViewState("quiz");
  };

  const finishQuiz = () => {
    setViewState("results");
    const entry = { category: selectedCategory, mode: quizMode, score: correctCount, total: questions.length, timeTaken: timeSpent, date: new Date().toLocaleDateString() };
    saveAttempts([entry, ...attempts].slice(0, 10));
    apiRequest("/api/aptitude/attempts", { method: "POST", body: JSON.stringify(entry) })
      .then((data) => { if (Array.isArray(data.attempts)) saveAttempts(data.attempts); })
      .catch(() => {});
  };

  const nextQuestion = () => {
    if (questionIndex + 1 < questions.length) setQuestionIndex(questionIndex + 1);
    else finishQuiz();
  };

  const handleBackClick = () => {
    if (viewState !== "dashboard") setViewState("dashboard");
    else onBackToDashboard();
  };

  const selectOption = (questionId, optionIndex) => setAnswers({ ...answers, [questionId]: optionIndex });

  const toggleFlag = (questionId) => {
    if (flagged.includes(questionId)) setFlagged(flagged.filter((id) => id !== questionId));
    else setFlagged([...flagged, questionId]);
  };

  const submitCurrentAnswer = (questionId) => setSubmitted({ ...submitted, [questionId]: true });

  const getOptionButtonClass = (isSelected, hasSubmitted, isCorrect) => {
    if (quizMode === "practice" && hasSubmitted && (isCorrect || isSelected)) {
      return `table-row-item aptitude-option-btn ${isCorrect ? "is-correct" : "is-wrong"}`;
    }
    return `table-row-item aptitude-option-btn ${isSelected ? "is-selected" : ""}`;
  };

  const isFlagged = currentQuestion && flagged.includes(currentQuestion.id);
  const isSubmitted = currentQuestion && submitted[currentQuestion.id];

  return (
    <div className="aptitude-container">
      <header className="aptitude-header">
        <div className="aptitude-header-left">
          <button onClick={handleBackClick} className="aptitude-back-btn">
            <ArrowLeft className="h-3.5 w-3.5" /> {viewState === "dashboard" ? "Dashboard" : "Back to Setup"}
          </button>
          <span className="aptitude-header-divider">/</span>
          <div className="aptitude-header-title">
            <div className="q-solve-btn aptitude-header-icon tone-emerald"><Brain className="h-4 w-4" /></div> <span>Aptitude & Logical Suite</span>
          </div>
        </div>

        {viewState === "quiz" && (
          <div className="aptitude-quiz-controls">
            {quizMode === "test" && (
              <div className="popover-header-badge aptitude-timer-badge tone-rose">
                <Clock className="h-3.5 w-3.5 animate-pulse" /> <span>Timer: {timeLeft}s</span>
              </div>
            )}
            <span className="aptitude-session-time">Session Time: <strong>{formatTime(timeSpent)}</strong></span>
            <button onClick={() => setScratchpadOpen(!scratchpadOpen)} className="sandbox-back-btn aptitude-notepad-toggle">
              <Calculator className="h-3.5 w-3.5" /> Notepad
            </button>
          </div>
        )}
      </header>

      <main className="aptitude-main">
        <div className="aptitude-layout-split">
          <div className="aptitude-layout-left">
            {viewState === "dashboard" && (
              <div className="aptitude-dashboard-stack">
                <div className="aptitude-banner">
                  <span className="courses-banner-tag tone-emerald">Aptitude Assessment Center</span>
                  <h2 className="courses-banner-title">Upgrade Your Logical Thinking</h2>
                  <p className="courses-banner-desc">Prepare for technical coding interviews, HR aptitude rounds, and system scaling mathematics with our premium interactive mocks.</p>
                </div>

                <div className="aptitude-card">
                  <h3 className="aptitude-card-header">Configure Assessment Plan</h3>
                  <div className="aptitude-field-group">
                    <label className="resume-field-lbl">Select Topic Category</label>
                    <div className="sysdesign-nodes-grid aptitude-options-grid">
                      {CATEGORIES.map((category) => {
                        const questionCount = category.id === "All" ? APTITUDE_QUESTIONS.length : APTITUDE_QUESTIONS.filter((question) => question.category === category.id).length;
                        const activeClass = selectedCategory === category.id ? "active emerald" : "";
                        return (
                          <button key={category.id} onClick={() => setSelectedCategory(category.id)} className={`aptitude-select-btn ${activeClass}`}>
                            <div className="aptitude-cat-header"><span className="aptitude-select-title">{category.label}</span><span className="q-api-badge aptitude-count-badge">{questionCount} Questions</span></div>
                            <p className="aptitude-select-desc">{category.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="aptitude-field-group">
                    <label className="resume-field-lbl">Select Practice Mode</label>
                    <div className="sysdesign-nodes-grid aptitude-options-grid">
                      <button onClick={() => setQuizMode("practice")} className={`aptitude-select-btn ${quizMode === "practice" ? "active indigo" : ""}`}>
                        <div className="aptitude-mode-header"><BookOpen className="h-4 w-4 text-indigo-400" /><span className="aptitude-select-title">Practice Mode</span></div>
                        <p className="aptitude-select-desc">No timer. Instant step-by-step math solutions after answering.</p>
                      </button>
                      <button onClick={() => setQuizMode("test")} className={`aptitude-select-btn ${quizMode === "test" ? "active emerald" : ""}`}>
                        <div className="aptitude-mode-header"><Clock className="h-4 w-4 text-rose-400" /><span className="aptitude-select-title">Timed Simulator</span></div>
                        <p className="aptitude-select-desc">60s per-question timer. Review final scores and details at the end.</p>
                      </button>
                    </div>
                  </div>

                  <button onClick={startQuiz} className="sysdesign-audit-btn aptitude-emerald-btn aptitude-start-btn"><Play className="h-4 w-4" fill="currentColor" /> Begin Practice Session</button>
                </div>
              </div>
            )}

            {viewState === "quiz" && currentQuestion && (
              <div className="aptitude-stack-md">
                <div className="practice-streak-card aptitude-quiz-meta">
                  <div className="aptitude-badge-row">
                    <span className="q-api-badge tone-emerald">{currentQuestion.category}</span>
                    {isFlagged && <span className="q-api-badge tone-amber">Flagged</span>}
                  </div>
                  <span className="ide-example-label">Question {questionIndex + 1} of {questions.length}</span>
                </div>

                <div className="practice-streak-card aptitude-question-card">
                  <div>
                    <span className="ide-example-label aptitude-problem-kicker">PROBLEM STATEMENT</span>
                    <h3 className="aptitude-question-text">{currentQuestion.question}</h3>
                  </div>

                  <div className="sysdesign-nodes-grid aptitude-options-grid">
                    {currentQuestion.options.map((option, optionIndex) => {
                      const isCorrect = optionIndex === currentQuestion.correctIndex;
                      const isSelected = answers[currentQuestion.id] === optionIndex;
                      return (
                        <button
                          key={optionIndex}
                          onClick={() => selectOption(currentQuestion.id, optionIndex)}
                          disabled={quizMode === "practice" && isSubmitted}
                          className={getOptionButtonClass(isSelected, isSubmitted, isCorrect)}
                        >
                          <div className="aptitude-option-inner">
                            <span className="aptitude-option-letter">{String.fromCharCode(65 + optionIndex)}.</span>
                            <span className="aptitude-option-label">{option}</span>
                            {quizMode === "practice" && isSubmitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {quizMode === "practice" && isSubmitted && (
                    <div className="behavioral-rewrite-panel">
                      <span className="behavioral-rewrite-header tone-text-emerald"><Sparkles className="h-4 w-4" /> Explanation:</span>
                      <p className="ide-desc-text aptitude-explanation-text">{currentQuestion.explanation}</p>
                    </div>
                  )}

                  <div className="aptitude-quiz-footer">
                    <button onClick={() => toggleFlag(currentQuestion.id)} className="sandbox-back-btn">
                      <Bookmark className="h-4 w-4" /> {isFlagged ? "Remove flag" : "Flag for review"}
                    </button>
                    <div className="aptitude-badge-row">
                      {quizMode === "practice" && !isSubmitted && (
                        <button onClick={() => submitCurrentAnswer(currentQuestion.id)} disabled={answers[currentQuestion.id] === undefined} className="sysdesign-audit-btn aptitude-emerald-btn">
                          Submit & Validate
                        </button>
                      )}
                      {(quizMode === "test" || isSubmitted) && (
                        <button onClick={nextQuestion} className="sysdesign-audit-btn">
                          {questionIndex + 1 < questions.length ? "Next Question" : "Finish Assessment"} <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {viewState === "results" && (
              <div className="aptitude-stack-md">
                <div className="practice-streak-card aptitude-results-summary">
                  <div><span className="popover-header-badge tone-emerald">Assessment Completed</span><h2 className="aptitude-results-title">Assessment Report Card</h2></div>
                  <div className="aptitude-accuracy-wrap">
                    <div className="streak-ring-container"><span className="aptitude-accuracy-pct">{accuracy}%</span></div>
                    <div><span className="ide-example-label">ACCURACY</span><p className="aptitude-accuracy-count">{correctCount} / {questions.length} Correct</p></div>
                  </div>
                </div>

                <div className="practice-streak-card aptitude-diagnostics-card">
                  <h3 className="behavioral-rewrite-header aptitude-diagnostics-heading">Question Diagnostics</h3>
                  <div className="aptitude-diagnostics-list">
                    {questions.map((question, index) => {
                      const isCorrect = answers[question.id] === question.correctIndex;
                      const statusClass = isCorrect ? "is-correct" : "is-wrong";
                      return (
                        <div key={question.id} className={`table-row-item aptitude-diagnostic-item ${statusClass}`}>
                          <div className="aptitude-diagnostic-top">
                            <div><span className="ide-example-label">Question {index + 1} · {question.category}</span><p className="aptitude-diagnostic-q">{question.question}</p></div>
                            <span className={`q-api-badge aptitude-diag-badge ${statusClass}`}>{isCorrect ? "Correct" : "Incorrect"}</span>
                          </div>
                          <div className="behavioral-rewrite-panel aptitude-diag-explanation">
                            <span className="behavioral-rewrite-header tone-text-emerald">Formula Explanation:</span>
                            <p className="ide-desc-text aptitude-diag-exp-text">{question.explanation}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="aptitude-results-actions">
                  <button onClick={() => setViewState("dashboard")} className="sandbox-back-btn">Back to Setup</button>
                  <button onClick={startQuiz} className="sysdesign-audit-btn">Retry Simulator</button>
                </div>
              </div>
            )}
          </div>

          {viewState === "quiz" && scratchpadOpen && (
            <aside className="aptitude-layout-right">
              <div className="aptitude-notepad-card">
                <div className="aptitude-notepad-header">
                  <span className="behavioral-rewrite-header tone-text-emerald"><Calculator className="h-4 w-4" /> Scratchpad</span>
                  <button onClick={() => setScratchpadOpen(false)} className="popover-header-badge aptitude-notepad-close">Close</button>
                </div>
                <textarea value={scratchpadText} onChange={(event) => setScratchpadText(event.target.value)} placeholder="Use this space for formulas..." className="aptitude-notepad-textarea" />
                <button onClick={() => setScratchpadText("")} className="ide-reset-btn aptitude-notepad-clear">Clear Notes</button>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
