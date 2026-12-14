import React, { useState } from "react";
import {
  Code2, Search, CheckCircle2, Circle, Play, ArrowLeft, Terminal, ChevronRight,
  RotateCcw, Building2, Lightbulb, Flame, Award, Loader2, ChevronDown, AlertTriangle
} from "lucide-react";
import "./DsaSandboxView.css";
import { evaluateQuestionCode } from "./dsaTestRunner";
import { LOCAL_DSA_QUESTIONS, CATEGORIES, DIFFICULTIES, LANGUAGES, DIFFICULTY_TONES } from "./dsaQuestionsData";

function getEditorCode(question, userCodeMap, language) {
  if (!question) return "";
  const saved = userCodeMap[question.id] || {};
  return saved[language] !== undefined ? saved[language] : question.starterCode[language] || "";
}

function QuestionListView({
  questions, searchQuery, onSearchChange, difficultyFilter, onDifficultyChange,
  categoryFilter, onCategoryChange, onSelectQuestion
}) {
  return (
    <main className="list-view-main">
      <div className="list-view-banner">
        <div className="list-view-banner-content">
          <span className="list-view-banner-tag">Interactive Practice Drills</span>
          <h2 className="list-view-banner-title">Master Data Structures & Algorithms</h2>
          <p className="list-view-banner-desc">Solve curated FAANG interview drills with our interactive code runner.</p>
        </div>
        <Award className="list-view-banner-watermark" />
      </div>

      <div className="list-view-filters-bar">
        <div className="search-input-wrapper">
          <Search className="search-input-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Questions"
            className="search-input-field"
          />
          {searchQuery && <button onClick={() => onSearchChange("")} className="search-input-clear-btn">×</button>}
        </div>

        <div className="difficulty-filters-group">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              onClick={() => onDifficultyChange(diff)}
              className={`difficulty-filter-btn ${difficultyFilter === diff ? "active" : ""}`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      <div className="categories-bar-row">
        <div className="categories-scroll-container">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`category-filter-badge ${categoryFilter === cat ? "active" : "inactive"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="questions-list-panel">
        <div className="table-header-row">
          <div className="col-status">Status</div>
          <div className="col-title">Title</div>
          <div className="col-category">Category</div>
          <div className="col-difficulty">Difficulty</div>
          <div className="col-action">Action</div>
        </div>

        <div className="table-body-rows">
          {questions.length > 0 ? questions.map((q) => (
            <div key={q.id} className="table-row-item">
              <div className="col-status">
                {q.solved ? <CheckCircle2 className="h-4 w-4 q-status-icon solved" /> : <Circle className="h-4 w-4 q-status-icon unsolved" />}
              </div>
              <div className="col-title">
                <div className="q-title-row">
                  <button onClick={() => onSelectQuestion(q.id)} className="q-title-btn">{q.title}</button>
                </div>
                <div className="q-companies-row">
                  {q.companies?.slice(0, 3).map((c) => <span key={c} className="q-company-tag">{c}</span>)}
                </div>
              </div>
              <div className="col-category"><span className="q-category-tag">{q.category}</span></div>
              <div className="col-difficulty">
                <span className={`q-difficulty-badge ${DIFFICULTY_TONES[q.difficulty] || DIFFICULTY_TONES.Hard}`}>{q.difficulty}</span>
              </div>
              <div className="col-action">
                <button onClick={() => onSelectQuestion(q.id)} className="q-solve-btn">
                  <Play className="h-3 w-3" fill="currentColor" /> Solve
                </button>
              </div>
            </div>
          )) : (
            <div className="popover-body sandbox-empty-state">
              No questions match your query. Try searching for "Two Sum", "Tree", or "DP".
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function ProblemDescriptionPane({ question, activeTab, onTabChange, onBackToList }) {
  return (
    <div className="ide-left-pane">
      <div className="ide-left-pane-header">
        <div>
          <button onClick={onBackToList} className="ide-back-to-list-btn">
            <ChevronRight className="h-3.5 w-3.5 ide-back-icon" /> All Problems
          </button>
        </div>
        <div className="ide-tab-group">
          <button onClick={() => onTabChange("description")} className={`ide-tab-btn ${activeTab === "description" ? "active" : ""}`}>
            Description
          </button>
          {question.hints?.length > 0 && (
            <button onClick={() => onTabChange("hints")} className={`ide-tab-btn ${activeTab === "hints" ? "active" : ""}`}>
              Hints ({question.hints.length})
            </button>
          )}
        </div>
      </div>

      <div className="ide-left-pane-content">
        {activeTab === "description" ? (
          <>
            <div>
              <div className="ide-desc-title-row">
                <h2 className="ide-desc-title">{question.title}</h2>
                <span className={`q-difficulty-badge ${DIFFICULTY_TONES[question.difficulty] || DIFFICULTY_TONES.Hard}`}>{question.difficulty}</span>
              </div>
              <div className="ide-desc-meta">
                <span>Category: <strong>{question.category}</strong></span>
                <span>•</span>
                <span>Acceptance: <strong>{question.acceptance}</strong></span>
              </div>
              {question.companies?.length > 0 && (
                <div className="ide-desc-companies">
                  <span className="ide-desc-companies-label"><Building2 className="h-3 w-3" /> Companies:</span>
                  {question.companies.map((c) => <span key={c} className="ide-desc-company-tag">{c}</span>)}
                </div>
              )}
            </div>
            <hr className="ide-section-divider" />
            <div className="ide-desc-text">{question.description}</div>

            {question.examples?.length > 0 && (
              <div className="ide-examples-section">
                <h3>Examples</h3>
                {question.examples.map((ex) => (
                  <div key={ex.id} className="ide-example-card">
                    <div><span className="ide-example-label">Input: </span><span className="input-val">{ex.input}</span></div>
                    <div><span className="ide-example-label">Output: </span><span className="output-val">{ex.output}</span></div>
                    {ex.explanation && (
                      <div className="ide-example-explanation">
                        <span className="ide-example-label ide-example-explanation-label">Explanation: </span>{ex.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {question.constraints?.length > 0 && (
              <div className="ide-constraints-section">
                <h3>Constraints</h3>
                <ul className="ide-constraints-list">
                  {question.constraints.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>
            )}
          </>
        ) : (
          <div className="ide-examples-section">
            <h3 className="ide-desc-title ide-hints-heading">
              <Lightbulb className="h-4 w-4 tone-text-amber" /> Problem Hints & Approach
            </h3>
            {question.hints?.map((hint, i) => (
              <div key={i} className="ide-hint-card">
                <div className="ide-hint-icon-box"><Lightbulb className="h-4 w-4" /></div>
                <div className="ide-hint-body">
                  <span className="ide-hint-title">Hint {i + 1}</span>
                  <p className="ide-hint-text">{hint}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function IdeConsolePanel({
  consoleTab, onConsoleTabChange, consoleLogs, onClearLogs,
  isRunningCode, runResults, displayCases, activeCaseIndex, onSelectCase
}) {
  const activeCase = displayCases[activeCaseIndex] || null;
  const activeCaseFields = activeCase ? [
    { label: "Input:", value: activeCase.input, className: "" },
    { label: "Expected:", value: activeCase.expected, className: "expected" },
    ...(runResults ? [{ label: "Received:", value: activeCase.received, className: `received ${activeCase.passed ? "match" : "mismatch"}` }] : [])
  ] : [];

  return (
    <div className="ide-console-panel">
      <div className="ide-console-header">
        <div className="ide-console-title">
          <Terminal className="h-4 w-4 tone-text-indigo" />
          <div className="ide-tab-group">
            <button type="button" onClick={() => onConsoleTabChange("testcases")} className={`ide-tab-btn ${consoleTab === "testcases" ? "active" : ""}`}>
              Testcases
            </button>
            <button type="button" onClick={() => onConsoleTabChange("console")} className={`ide-tab-btn ${consoleTab === "console" ? "active" : ""}`}>
              Console
            </button>
          </div>
        </div>
        {consoleTab === "console" && consoleLogs.length > 0 && (
          <button type="button" onClick={onClearLogs} className="ide-reset-btn">Clear</button>
        )}
      </div>

      <div className="ide-console-body">
        {isRunningCode && (
          <div className="ide-console-placeholder">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-400 mr-2" />
            Evaluating solution against test cases...
          </div>
        )}

        {!isRunningCode && consoleTab === "testcases" && (
          <div>
            {runResults && (
              <div className={`ide-console-status-row ${runResults.status}`}>
                {runResults.status === "success"
                  ? <><CheckCircle2 className="h-4 w-4 text-emerald-400" /><span>All Test Cases Passed!</span></>
                  : <><AlertTriangle className="h-4 w-4 text-rose-400" /><span>Wrong Answer / Execution Failed</span></>}
              </div>
            )}

            <div className="ide-console-testcase-tabs">
              {displayCases.map((tc, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => onSelectCase(i)}
                  className={`ide-console-testcase-tab-btn ${activeCaseIndex === i ? "active" : ""} ${runResults ? (tc.passed ? "passed" : "failed") : ""}`}
                >
                  Case {i + 1}
                </button>
              ))}
            </div>

            {activeCase && (
              <div className="ide-console-results-details">
                {activeCaseFields.map((field) => (
                  <div key={field.label} className="ide-console-results-field">
                    <span className="ide-console-results-label">{field.label}</span>
                    <span className={`ide-console-results-val ${field.className}`}>{field.value}</span>
                  </div>
                ))}
              </div>
            )}

            {!runResults && (
              <p className="ide-console-hint-note">Click Run or press Ctrl + Enter (Cmd + Enter) to test your code.</p>
            )}
          </div>
        )}

        {!isRunningCode && consoleTab === "console" && (
          consoleLogs.length > 0 ? (
            <div className="ide-console-log-list">
              {consoleLogs.map((line, i) => <div key={i} className="ide-console-log-line">{line}</div>)}
            </div>
          ) : (
            <div className="ide-console-placeholder">
              No console output yet. Click Run or press Ctrl + Enter to execute your code.
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function DsaSandboxView({ onBackToDashboard, initialQuestionId, initialCategory }) {
  const [questions, setQuestions] = useState(LOCAL_DSA_QUESTIONS);
  const [selectedQuestionId, setSelectedQuestionId] = useState(initialQuestionId || null);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory || "All");
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [userCodeMap, setUserCodeMap] = useState({});
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResults, setRunResults] = useState(null);
  const [activeCaseIndex, setActiveCaseIndex] = useState(0);
  const [consoleTab, setConsoleTab] = useState("testcases");
  const [consoleLogs, setConsoleLogs] = useState([]);

  const activeQuestion = questions.find((q) => q.id === selectedQuestionId) || null;
  const displayCases = runResults?.cases || activeQuestion?.testCases || [];
  const solvedCount = questions.filter((q) => q.solved).length;
  const activeLanguageLabel = (LANGUAGES.find((l) => l.id === selectedLanguage) || { name: "Java" }).name;
  const currentCode = getEditorCode(activeQuestion, userCodeMap, selectedLanguage);

  const normalizedQuery = searchQuery.toLowerCase();
  const filteredQuestions = questions.filter((q) =>
    (!searchQuery || q.title.toLowerCase().includes(normalizedQuery) || q.category.toLowerCase().includes(normalizedQuery)) &&
    (difficultyFilter === "All" || q.difficulty === difficultyFilter) &&
    (categoryFilter === "All" || q.category === categoryFilter)
  );

  const selectQuestion = (questionId) => {
    setSelectedQuestionId(questionId);
    setActiveTab("description");
    setRunResults(null);
    setActiveCaseIndex(0);
    setConsoleLogs([]);
    setConsoleTab("testcases");
    setIsRunningCode(false);
  };

  const handleRunCode = () => {
    if (!activeQuestion || isRunningCode) return;
    setIsRunningCode(true);
    setRunResults(null);
    setTimeout(() => {
      setIsRunningCode(false);
      const evaluation = evaluateQuestionCode(activeQuestion, currentCode, selectedLanguage, activeLanguageLabel);
      setRunResults({ status: evaluation.status, cases: evaluation.cases });
      setActiveCaseIndex(0);
      setConsoleLogs(evaluation.logs);
      if (evaluation.status === "success") {
        setQuestions((prev) => prev.map((q) => (q.id === activeQuestion.id ? { ...q, solved: true } : q)));
      }
    }, 600);
  };

  const updateCode = (newCode) => {
    if (!activeQuestion) return;
    setUserCodeMap((prev) => ({
      ...prev,
      [activeQuestion.id]: { ...(prev[activeQuestion.id] || {}), [selectedLanguage]: newCode }
    }));
  };

  const handleEditorKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      handleRunCode();
    }
  };

  return (
    <div className="sandbox-container">
      <div className="glow-bg-1" />
      <div className="glow-bg-2" />

      <header className="sandbox-header">
        <div className="sandbox-header-left">
          <button onClick={onBackToDashboard} className="sandbox-back-btn">
            <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
          </button>
          <span className="sandbox-header-divider">/</span>
          <div className="sandbox-header-title">
            <div className="q-solve-btn sandbox-header-icon"><Code2 className="h-4 w-4" /></div>
            <span>DSA Sandbox</span>
          </div>
        </div>

        <div className="sandbox-header-right">
          <div className="sandbox-header-stats-item">
            <span>Solved:</span>
            <span className="sandbox-header-solved-count">{solvedCount} / {questions.length}</span>
          </div>
          <div className="sandbox-header-stats-divider" />
          <div className="sandbox-header-stats-item">
            <Flame className="h-3.5 w-3.5 tone-text-orange" />
            <span className="sandbox-header-streak-label">12 Day Streak</span>
          </div>
        </div>
      </header>

      {!activeQuestion ? (
        <QuestionListView
          questions={filteredQuestions}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          difficultyFilter={difficultyFilter}
          onDifficultyChange={setDifficultyFilter}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          onSelectQuestion={selectQuestion}
        />
      ) : (
        <main className="ide-layout">
          <ProblemDescriptionPane
            question={activeQuestion}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onBackToList={() => selectQuestion(null)}
          />

          <div className="ide-right-pane">
            <div className="ide-right-pane-header">
              <div className="ide-header-action-group">
                <div className="ide-lang-selector-wrapper">
                  <button onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)} className="ide-lang-selector-btn">
                    <span>{activeLanguageLabel}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  </button>
                  {isLangDropdownOpen && (
                    <>
                      <div className="notification-popover-backdrop" onClick={() => setIsLangDropdownOpen(false)} />
                      <div className="ide-lang-selector-dropdown">
                        {LANGUAGES.map((lang) => (
                          <button
                            key={lang.id}
                            onClick={() => { setSelectedLanguage(lang.id); setIsLangDropdownOpen(false); }}
                            className={`ide-lang-option-btn ${selectedLanguage === lang.id ? "selected" : ""}`}
                          >
                            {lang.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="ide-header-action-group">
                <button
                  type="button"
                  onClick={() => updateCode(activeQuestion.starterCode[selectedLanguage])}
                  className="ide-reset-btn"
                  title="Reset code to starter template"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={isRunningCode}
                  className="ide-run-btn"
                  title="Run code against test cases (Ctrl + Enter)"
                >
                  {isRunningCode ? <Loader2 className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" fill="currentColor" />}
                  {isRunningCode ? "Running..." : "Run"}
                </button>
              </div>
            </div>

            <div className="ide-editor-container" style={{ fontSize: "13px" }}>
              <div className="ide-line-numbers">
                {currentCode.split("\n").map((_line, i) => (
                  <span key={i} className="ide-line-num-item">{i + 1}</span>
                ))}
              </div>
              <textarea
                value={currentCode}
                onChange={(e) => updateCode(e.target.value)}
                spellCheck={false}
                style={{ fontSize: "13px", tabSize: 4, MozTabSize: 4 }}
                onKeyDown={handleEditorKeyDown}
                className="ide-textarea-editor"
                placeholder="// Write your code here..."
              />
            </div>

            <IdeConsolePanel
              consoleTab={consoleTab}
              onConsoleTabChange={setConsoleTab}
              consoleLogs={consoleLogs}
              onClearLogs={() => setConsoleLogs([])}
              isRunningCode={isRunningCode}
              runResults={runResults}
              displayCases={displayCases}
              activeCaseIndex={activeCaseIndex}
              onSelectCase={setActiveCaseIndex}
            />
          </div>
        </main>
      )}
    </div>
  );
}
