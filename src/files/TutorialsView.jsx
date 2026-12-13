import React, { useState, useEffect } from "react";
import {
  ArrowLeft, BookOpen, Clock, Search, ThumbsUp, Sparkles, Bookmark,
  CheckCircle2, Copy, Check, X, ChevronRight, ChevronLeft, Lightbulb, Zap, ArrowUpRight
} from "lucide-react";
import { apiRequest } from "./apiClient";
import { DEFAULT_TUTORIALS } from "./tutorialsData";
import "./TutorialsView.css";

export { DEFAULT_TUTORIALS };

const CATEGORIES = ["All", "Algorithms", "System Design", "Career & Mock", "Languages", "Bookmarked"];
const BADGE_TONES = { "System Design": "tone-purple", "Career & Mock": "tone-emerald", Languages: "tone-cyan", default: "tone-indigo" };

// Load and save tutorial ID lists (bookmarks, likes, completed) in localStorage
function loadSavedIds(storageKey) {
  try { return JSON.parse(localStorage.getItem(storageKey)) || []; }
  catch { return []; }
}
function saveIdsToStorage(storageKey, ids, setIds) {
  setIds(ids);
  try { localStorage.setItem(storageKey, JSON.stringify(ids)); } catch {}
}
function findTutorialById(tutorialId) {
  return tutorialId ? DEFAULT_TUTORIALS.find((tutorial) => tutorial.id === tutorialId) || null : null;
}

function CapacityEstimator() {
  const [dailyActiveUsers, setDailyActiveUsers] = useState(10);
  const [requestsPerUser, setRequestsPerUser] = useState(20);
  const [payloadKb, setPayloadKb] = useState(2);

  // Compute QPS and storage projections from slider values
  const dailyRequests = dailyActiveUsers * 1e6 * requestsPerUser;
  const averageQps = Math.round(dailyRequests / 86400);
  const dailyStorageGb = ((dailyRequests * payloadKb) / (1024 * 1024)).toFixed(1);
  const threeYearStorageTb = ((dailyStorageGb * 365 * 3 * 3) / 1024).toFixed(1);

  return (
    <div className="tutorial-estimator-widget">
      <div className="tutorial-estimator-header"><Zap className="h-4 w-4 text-indigo-400" /><h3>Live Capacity Estimator Calculator</h3></div>
      <div className="tutorial-estimator-inputs">
        <div className="estimator-field">
          <label>Daily Active Users (DAU)</label>
          <div className="estimator-input-row">
            <input type="range" min={1} max={100} step={1} value={dailyActiveUsers} onChange={(event) => setDailyActiveUsers(Number(event.target.value))} />
            <span className="estimator-val">{dailyActiveUsers} Million</span>
          </div>
        </div>
        <div className="estimator-field">
          <label>Requests per User / Day</label>
          <div className="estimator-input-row">
            <input type="range" min={5} max={100} step={5} value={requestsPerUser} onChange={(event) => setRequestsPerUser(Number(event.target.value))} />
            <span className="estimator-val">{requestsPerUser} req/day</span>
          </div>
        </div>
        <div className="estimator-field">
          <label>Average Payload Size (KB)</label>
          <div className="estimator-input-row">
            <input type="range" min={1} max={20} step={1} value={payloadKb} onChange={(event) => setPayloadKb(Number(event.target.value))} />
            <span className="estimator-val">{payloadKb} KB</span>
          </div>
        </div>
      </div>
      <div className="tutorial-estimator-results">
        <div className="estimator-result-card"><span className="lbl">Average QPS</span><span className="val">{averageQps.toLocaleString()} req/s</span></div>
        <div className="estimator-result-card"><span className="lbl">Peak QPS (2x)</span><span className="val text-purple-400">{(averageQps * 2).toLocaleString()} req/s</span></div>
        <div className="estimator-result-card"><span className="lbl">Daily Ingestion</span><span className="val text-cyan-400">{dailyStorageGb} GB/day</span></div>
        <div className="estimator-result-card"><span className="lbl">3-Year Storage (3x Repl)</span><span className="val text-amber-400">{threeYearStorageTb} TB</span></div>
      </div>
    </div>
  );
}

function TutorialCard({ tutorial, isBookmarked, isLiked, isCompleted, onSelect, onToggleFlag, onTagClick }) {
  const badgeTone = BADGE_TONES[tutorial.category] || BADGE_TONES.default;
  return (
    <div className={`tutorial-card ${isCompleted ? "is-completed" : ""}`} onClick={() => onSelect(tutorial)} role="button" tabIndex={0} onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && onSelect(tutorial)}>
      <div className="tutorial-card-top-content">
        <div className="tutorial-card-header">
          <span className={`tutorial-card-badge ${badgeTone}`}>{tutorial.category}</span>
          <div className="tutorial-card-header-actions">
            <span className="tutorial-card-readtime"><Clock className="h-3 w-3" /> {tutorial.readTime}</span>
            <button type="button" onClick={(event) => onToggleFlag(tutorial.id, "bookmark", event)} className={`tutorial-icon-btn ${isBookmarked ? "active-bookmark" : ""}`} title={isBookmarked ? "Remove Bookmark" : "Bookmark Guide"}>
              <Bookmark className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {isCompleted && <div className="tutorial-completed-ribbon"><CheckCircle2 className="h-3 w-3" /> Completed</div>}
        <h3 className="tutorial-card-title">{tutorial.title}</h3>
        <p className="tutorial-card-desc">{tutorial.summary}</p>
        <div className="tutorial-card-tags-list">
          {tutorial.tags?.map((tag) => (
            <span key={tag} className="tutorial-card-tag-item" onClick={(event) => { event.stopPropagation(); onTagClick(tag); }}>#{tag}</span>
          ))}
        </div>
      </div>
      <div className="tutorial-card-bottom-content">
        <div className="tutorial-card-footer">
          <span>By <strong>{tutorial.author}</strong></span>
          <button type="button" onClick={(event) => onToggleFlag(tutorial.id, "like", event)} className={`tutorial-like-btn ${isLiked ? "liked" : ""}`} title="Like this tutorial">
            <ThumbsUp className="h-3 w-3" /> {tutorial.likes + (isLiked ? 1 : 0)}
          </button>
        </div>
        <button type="button" onClick={(event) => { event.stopPropagation(); onSelect(tutorial); }} className="tutorial-card-read-btn">
          <span>Read Blueprint</span><ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function TutorialReader({ tutorial, index, total, isLiked, isBookmarked, isCompleted, copiedSectionIndex, onCopy, onClose, onToggleFlag, onStep, onRelatedAction }) {
  return (
    <div className="tutorial-modal-overlay" onClick={onClose}>
      <div className="tutorial-reader-modal" onClick={(event) => event.stopPropagation()}>
        <div className="tutorial-reader-header">
          <div className="tutorial-reader-header-left">
            <button type="button" onClick={onClose} className="tutorial-reader-back-btn"><ArrowLeft className="h-4 w-4" /><span>Back to Tutorials</span></button>
            <div className="tutorial-reader-breadcrumbs"><span>Tutorials</span><span>/</span><span className="active-cat">{tutorial.category}</span></div>
          </div>
          <div className="tutorial-reader-header-right">
            <button type="button" onClick={(event) => onToggleFlag(tutorial.id, "like", event)} className={`tutorial-modal-btn ${isLiked ? "active" : ""}`} title="Like Tutorial">
              <ThumbsUp className="h-3.5 w-3.5" /><span>{tutorial.likes + (isLiked ? 1 : 0)}</span>
            </button>
            <button type="button" onClick={(event) => onToggleFlag(tutorial.id, "bookmark", event)} className={`tutorial-modal-btn ${isBookmarked ? "active" : ""}`} title="Bookmark Tutorial">
              <Bookmark className="h-3.5 w-3.5" /><span>{isBookmarked ? "Saved" : "Save"}</span>
            </button>
            <button type="button" onClick={(event) => onToggleFlag(tutorial.id, "complete", event)} className={`tutorial-modal-btn ${isCompleted ? "completed" : ""}`} title="Toggle Read / Unread Status">
              <CheckCircle2 className="h-3.5 w-3.5" /><span>{isCompleted ? "Completed" : "Mark as Read"}</span>
            </button>
            <button type="button" onClick={onClose} className="tutorial-reader-close-btn" title="Close Reader (Esc)"><X className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="tutorial-reader-body">
          <div className="tutorial-reader-meta-ribbon">
            <span className="tutorial-reader-badge">{tutorial.category}</span>
            <span className="tutorial-reader-type-pill">{tutorial.type}</span>
            <span className="tutorial-reader-time"><Clock className="h-3.5 w-3.5 text-slate-400" /> {tutorial.readTime}</span>
            <span className="tutorial-reader-author">By {tutorial.author}</span>
          </div>
          <h1 className="tutorial-reader-title">{tutorial.title}</h1>
          <p className="tutorial-reader-summary">{tutorial.summary}</p>
          <div className="tutorial-reader-tags">{tutorial.tags?.map((tag) => <span key={tag} className="tutorial-reader-tag">#{tag}</span>)}</div>
          <div className="tutorial-reader-divider" />

          <div className="tutorial-reader-sections-container">
            {tutorial.sections?.map((section, sectionIndex) => (
              <section key={sectionIndex} className="tutorial-content-section">
                <h2 className="tutorial-section-heading"><span className="tutorial-section-index">{sectionIndex + 1}</span>{section.heading}</h2>
                {section.content && <div className="tutorial-section-text">{section.content.split("\n\n").map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}</div>}
                {section.steps && (
                  <div className="tutorial-steps-grid">
                    {section.steps.map((step) => (
                      <div key={step.num} className="tutorial-step-card">
                        <div className="tutorial-step-num">{step.num}</div>
                        <div className="tutorial-step-content"><h4>{step.title}</h4><p>{step.desc}</p></div>
                      </div>
                    ))}
                  </div>
                )}
                {section.callout && (
                  <div className={`tutorial-callout-box ${section.callout.type || "tip"}`}>
                    <div className="tutorial-callout-header"><Lightbulb className="h-4 w-4 text-amber-400" /><span>{section.callout.title}</span></div>
                    <p>{section.callout.text}</p>
                  </div>
                )}
                {section.interactiveWidget === "estimator" && <CapacityEstimator />}
                {section.code && (
                  <div className="tutorial-code-box">
                    <div className="tutorial-code-header">
                      <span className="tutorial-code-lang">{section.language || "code"}</span>
                      <button type="button" onClick={() => onCopy(section.code, sectionIndex)} className="tutorial-copy-btn">
                        {copiedSectionIndex === sectionIndex ? <><Check className="h-3 w-3 text-emerald-400" /><span className="text-emerald-400">Copied!</span></> : <><Copy className="h-3 w-3" /><span>Copy Code</span></>}
                      </button>
                    </div>
                    <pre className="tutorial-code-pre"><code>{section.code}</code></pre>
                  </div>
                )}
                {section.table && (
                  <div className="tutorial-table-wrapper">
                    <table className="tutorial-table">
                      <thead><tr>{section.table.headers.map((header, headerIndex) => <th key={headerIndex}>{header}</th>)}</tr></thead>
                      <tbody>{section.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex} className={cellIndex === 0 ? "font-bold text-white" : ""}>{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {tutorial.relatedAction && (
            <div className="tutorial-action-banner">
              <div className="tutorial-action-banner-text">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                <div><h4>Put This Blueprint Into Action</h4><p>Test your understanding with real interactive problems and live code sandboxes.</p></div>
              </div>
              <button type="button" onClick={() => onRelatedAction(tutorial.relatedAction)} className="tutorial-action-banner-btn">
                <span>{tutorial.relatedAction.label}</span><ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="tutorial-reader-footer">
          <button type="button" onClick={() => onStep(-1)} disabled={index <= 0} className="tutorial-nav-arrow-btn"><ChevronLeft className="h-4 w-4" /><span>Previous Tutorial</span></button>
          <div className="tutorial-footer-counter">Guide {index + 1} of {total}</div>
          <button type="button" onClick={() => onStep(1)} disabled={index >= total - 1} className="tutorial-nav-arrow-btn"><span>Next Tutorial</span><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}

export default function TutorialsView({ onBackToDashboard, initialTutorialId = null, onNavigateToDsa, onNavigateToSysDesign, onNavigateToBehavioral }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [copiedCodeIndex, setCopiedCodeIndex] = useState(null);
  const [selectedTutorial, setSelectedTutorial] = useState(findTutorialById(initialTutorialId));
  const [bookmarkedIds, setBookmarkedIds] = useState(loadSavedIds("prepos_bookmarked_tutorials"));
  const [likedIds, setLikedIds] = useState(loadSavedIds("prepos_liked_tutorials"));
  const [completedIds, setCompletedIds] = useState(loadSavedIds("prepos_completed_tutorials"));

  useEffect(() => {
    const foundTutorial = findTutorialById(initialTutorialId);
    if (foundTutorial) setSelectedTutorial(foundTutorial);
  }, [initialTutorialId]);

  // Sync saved bookmarks, likes, and completion state from the backend if available
  useEffect(() => {
    apiRequest("/api/tutorials/state")
      .then((data) => {
        if (!data.bookmarkedIds?.length && !data.likedIds?.length && !data.completedIds?.length) return;
        if (Array.isArray(data.bookmarkedIds)) saveIdsToStorage("prepos_bookmarked_tutorials", data.bookmarkedIds, setBookmarkedIds);
        if (Array.isArray(data.likedIds)) saveIdsToStorage("prepos_liked_tutorials", data.likedIds, setLikedIds);
        if (Array.isArray(data.completedIds)) saveIdsToStorage("prepos_completed_tutorials", data.completedIds, setCompletedIds);
      })
      .catch(() => {});
  }, []);

  // Close the reader modal when pressing Escape
  useEffect(() => {
    if (!selectedTutorial) return;
    const handleKeyDown = (event) => { if (event.key === "Escape") setSelectedTutorial(null); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTutorial]);

  // Toggle a tutorial ID in local state, localStorage, and backend
  const toggleSavedId = (tutorialId, list, setList, storageKey, apiAction, event) => {
    if (event) event.stopPropagation();
    const updatedList = list.includes(tutorialId) ? list.filter((id) => id !== tutorialId) : [...list, tutorialId];
    saveIdsToStorage(storageKey, updatedList, setList);
    apiRequest(`/api/tutorials/${encodeURIComponent(tutorialId)}/${apiAction}`, { method: "POST" }).catch(() => {});
  };

  const toggleFlag = (tutorialId, action, event) => {
    if (action === "bookmark") toggleSavedId(tutorialId, bookmarkedIds, setBookmarkedIds, "prepos_bookmarked_tutorials", "bookmark", event);
    else if (action === "like") toggleSavedId(tutorialId, likedIds, setLikedIds, "prepos_liked_tutorials", "like", event);
    else if (action === "complete") toggleSavedId(tutorialId, completedIds, setCompletedIds, "prepos_completed_tutorials", "complete", event);
  };

  const copyToClipboard = (text, sectionIndex) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeIndex(sectionIndex);
    setTimeout(() => setCopiedCodeIndex(null), 2200);
  };

  const normalizedQuery = searchQuery.toLowerCase();
  const matchingTutorials = DEFAULT_TUTORIALS.filter((tutorial) => {
    const matchesText = tutorial.title.toLowerCase().includes(normalizedQuery) || tutorial.summary.toLowerCase().includes(normalizedQuery);
    const matchesTag = tutorial.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery));
    let matchesCategory = tutorial.category === selectedCategory;
    if (selectedCategory === "All") matchesCategory = true;
    else if (selectedCategory === "Bookmarked") matchesCategory = bookmarkedIds.includes(tutorial.id);
    return (matchesText || matchesTag) && matchesCategory;
  });

  const filteredTutorials = matchingTutorials.sort((first, second) => {
    if (sortBy === "popular") return second.likes + (likedIds.includes(second.id) ? 1 : 0) - (first.likes + (likedIds.includes(first.id) ? 1 : 0));
    if (sortBy === "title") return first.title.localeCompare(second.title);
    return 0;
  });

  const currentTutorialIndex = selectedTutorial ? DEFAULT_TUTORIALS.findIndex((tutorial) => tutorial.id === selectedTutorial.id) : -1;

  const handleRelatedAction = (action) => {
    if (!action) return;
    if (action.type === "dsa" && onNavigateToDsa) onNavigateToDsa(action.questionId || null, action.category || "All");
    else if (action.type === "sysdesign" && onNavigateToSysDesign) onNavigateToSysDesign();
    else if (action.type === "behavioral" && onNavigateToBehavioral) onNavigateToBehavioral();
  };

  const getCategoryCount = (category) => {
    if (category === "All") return DEFAULT_TUTORIALS.length;
    if (category === "Bookmarked") return bookmarkedIds.length;
    return DEFAULT_TUTORIALS.filter((tutorial) => tutorial.category === category).length;
  };

  return (
    <div className="tutorials-container">
      <header className="tutorials-header">
        <div className="tutorials-header-left">
          <button onClick={onBackToDashboard} className="tutorials-back-btn"><ArrowLeft className="h-3.5 w-3.5" />Dashboard</button>
          <span className="tutorials-header-divider">/</span>
          <div className="tutorials-header-title"><div className="tutorials-icon-badge"><BookOpen className="h-4 w-4" /></div><span>Developer Blueprints & Guides</span></div>
        </div>
        <div className="tutorials-header-right"><span className="tutorials-count-badge"><Sparkles className="h-3 w-3" /> {DEFAULT_TUTORIALS.length} Technical Blueprints</span></div>
      </header>

      <main className="tutorials-main">
        <div className="tutorials-hero-banner">
          <div className="tutorials-hero-left">
            <div className="tutorials-content-title-area"><h2>Developer Tutorials & Blueprints</h2><span className="tutorials-live-tag">Interactive Engineering Knowledge</span></div>
            <p className="tutorials-content-subtitle">Deep dives into algorithm templates, distributed system calculations, STAR behavioral scripts, and concurrency.</p>
          </div>
          <div className="tutorials-hero-stats">
            <div className="tutorials-stat-pill"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /><span><strong>{completedIds.length}</strong> Completed</span></div>
            <div className="tutorials-stat-pill"><Bookmark className="h-3.5 w-3.5 text-amber-400" /><span><strong>{bookmarkedIds.length}</strong> Bookmarked</span></div>
          </div>
        </div>

        <div className="tutorials-filter-bar">
          <div className="tutorials-category-pills">
            {CATEGORIES.map((category) => (
              <button key={category} type="button" onClick={() => setSelectedCategory(category)} className={`tutorials-cat-pill ${selectedCategory === category ? "active" : ""}`}>
                {category === "Bookmarked" && <Bookmark className="h-3 w-3 inline mr-1" />}<span>{category}</span><span className="tutorials-pill-count">{getCategoryCount(category)}</span>
              </button>
            ))}
          </div>
          <div className="tutorials-actions-bar">
            <div className="search-input-wrapper">
              <Search className="search-input-icon" />
              <input type="text" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search tutorials, patterns or tags..." className="search-input-field" />
              {searchQuery && <button type="button" onClick={() => setSearchQuery("")} className="search-clear-btn" title="Clear search">✕</button>}
            </div>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="tutorials-sort-select">
              <option value="popular">Most Popular (Likes)</option>
              <option value="title">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {filteredTutorials.length === 0 ? (
          <div className="tutorials-empty-state">
            <BookOpen className="h-10 w-10 mb-3 text-slate-500" />
            <h3>No tutorials found</h3>
            <p>Try clearing your search query or choosing another category tab.</p>
            <button onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }} className="tutorials-reset-btn">Reset Filters</button>
          </div>
        ) : (
          <div className="tutorials-grid-3">
            {filteredTutorials.map((tutorial) => (
              <TutorialCard
                key={tutorial.id} tutorial={tutorial}
                isBookmarked={bookmarkedIds.includes(tutorial.id)} isLiked={likedIds.includes(tutorial.id)} isCompleted={completedIds.includes(tutorial.id)}
                onSelect={setSelectedTutorial} onToggleFlag={toggleFlag} onTagClick={setSearchQuery}
              />
            ))}
          </div>
        )}
      </main>

      {selectedTutorial && (
        <TutorialReader
          tutorial={selectedTutorial} index={currentTutorialIndex} total={DEFAULT_TUTORIALS.length}
          isLiked={likedIds.includes(selectedTutorial.id)} isBookmarked={bookmarkedIds.includes(selectedTutorial.id)} isCompleted={completedIds.includes(selectedTutorial.id)}
          copiedSectionIndex={copiedCodeIndex} onCopy={copyToClipboard} onClose={() => setSelectedTutorial(null)} onToggleFlag={toggleFlag}
          onStep={(stepOffset) => { const nextTutorial = DEFAULT_TUTORIALS[currentTutorialIndex + stepOffset]; if (nextTutorial) setSelectedTutorial(nextTutorial); }}
          onRelatedAction={handleRelatedAction}
        />
      )}
    </div>
  );
}
