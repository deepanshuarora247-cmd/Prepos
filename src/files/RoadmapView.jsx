import React, { useState, useEffect } from "react";
import {
  ArrowLeft, Map, CheckCircle2, Circle, Clock, Sparkles,
  Compass, Terminal, Shield, X, BookOpen, Check, Search
} from "lucide-react";
import { apiRequest } from "./apiClient";
import "./RoadmapView.css";

const STORAGE_KEY = "prepos_completed_roadmap_milestones";

const ROADMAP_TRACKS = [
  {
    id: "frontend",
    title: "Frontend Engineering",
    duration: "5-7 Weeks",
    description: "Master user interfaces, CSS architectures, performance tuning, React render lifecycles, and build pipelines.",
    color: "cyan",
    milestones: [
      { id: "fe-1", title: "Modern DOM, Semantic HTML & CSS Layouts", desc: "Learn layouts with Flexbox and Grid, responsive typography, and advanced styling using TailwindCSS.", duration: "1 Week", resources: ["TailwindCSS media rules", "Flexbox vs Grid performance"] },
      { id: "fe-2", title: "React Core, State Flow & Performance", desc: "Deep dive into virtual DOM diffing, useMemo/useCallback optimizations, and global state (Redux/Zustand).", duration: "2 Weeks", resources: ["React Fiber reconciler", "Rerender tracking & profiling"] },
      { id: "fe-3", title: "Web Performance, Core Web Vitals & Hydration", desc: "Improve LCP, CLS, FID. Master server-side rendering (SSR), static site generation (SSG), and code splitting.", duration: "2 Weeks", resources: ["Next.js hydration lifecycle", "Dynamic bundle code splitting"] },
      { id: "fe-4", title: "Build Systems, Monorepos & Bundlers", desc: "Configure Vite, Webpack, ESLint, and manage dependencies in custom monorepos (Lerna/Nx).", duration: "1 Week", resources: ["Webpack bundle optimization", "ESModules vs CommonJS"] }
    ]
  },
  {
    id: "backend",
    title: "Backend Engineering",
    duration: "6-8 Weeks",
    description: "Build concurrent APIs, secure backend logic, structure database models, and write distributed network systems.",
    color: "indigo",
    milestones: [
      { id: "be-1", title: "Server Environments & REST/GraphQL API Design", desc: "Write high-throughput APIs using Node/Go/Python. Design resilient endpoints, rate limiting, and CORS headers.", duration: "1.5 Weeks", resources: ["REST design guidelines", "GraphQL queries & resolvers"] },
      { id: "be-2", title: "Relational DBs, Isolation Levels & SQL Optimization", desc: "Master PostgreSQL indexes, explain plans, query tuning, transaction safety (ACID), and concurrency controls.", duration: "2 Weeks", resources: ["DB index B-Trees", "Read Committed vs Serializable"] },
      { id: "be-3", title: "Distributed Caching & Ring Topology", desc: "Speed up response cycles using Redis/Memcached. Design Consistent Hashing rings and prevent cache stamps.", duration: "2 Weeks", resources: ["Consistent hashing nodes", "Write-through vs Write-back caches"] },
      { id: "be-4", title: "Event Pipelines & Message Queues", desc: "Leverage message queues (Kafka, RabbitMQ) to decouple heavy computational workloads asynchronously.", duration: "1.5 Weeks", resources: ["Kafka stream partitions", "At-least-once deliveries"] }
    ]
  },
  {
    id: "fullstack",
    title: "Full Stack Development",
    duration: "7-9 Weeks",
    description: "Align client interfaces and servers, implement secure authentication, and orchestrate automated deployments.",
    color: "purple",
    milestones: [
      { id: "fs-1", title: "Client-Server Authentication & Sessions", desc: "Build secure authentication flows using JWT, sessions, cookie stores, OAuth2, and security headers.", duration: "2 Weeks", resources: ["CSRF & XSS prevention", "OAuth2 authorization code flow"] },
      { id: "fs-2", title: "Data Syncing, ORMs & Schema Migrations", desc: "Sync database schemas with code using Prisma or Mongoose, handling migration scripts without downtime.", duration: "2 Weeks", resources: ["Prisma schema relationships", "Zero-downtime database updates"] },
      { id: "fs-3", title: "Full-Stack Frameworks & Server Actions", desc: "Integrate Next.js Server Components, Server Actions, and client caching mechanisms.", duration: "2 Weeks", resources: ["React Server Components layout", "Vercel serverless functions"] },
      { id: "fs-4", title: "Containerization, CI/CD & Deployments", desc: "Dockerize apps, compile multi-stage builds, and configure GitHub Actions pipelines for automated cloud hosting.", duration: "1.5 Weeks", resources: ["Docker multi-stage builds", "GitHub Actions deploy scripts"] }
    ]
  },
  {
    id: "aiml",
    title: "AI & Machine Learning",
    duration: "8-10 Weeks",
    description: "Deep dive into model architectures, vector embeddings, fine-tuning techniques, and autonomous AI agents.",
    color: "emerald",
    milestones: [
      { id: "ai-1", title: "Python ML Core Stack & Data Processing", desc: "Master array operations in NumPy, data transformation in Pandas, and classical ML models in Scikit-Learn.", duration: "2 Weeks", resources: ["NumPy matrix dot products", "Pandas query vector filtering"] },
      { id: "ai-2", title: "Neural Networks & Deep Learning Core", desc: "Train feedforward networks, configure activation layers, and compute backpropagation steps using PyTorch.", duration: "2.5 Weeks", resources: ["PyTorch tensors operations", "Loss function gradient updates"] },
      { id: "ai-3", title: "RAG Architectures, Vector DBs & LLMs", desc: "Build Retrieval-Augmented Generation pipelines using LangChain, query Pinecone/Chroma, and manage context windows.", duration: "2.5 Weeks", resources: ["Cosine similarity vector search", "Prompt template context loading"] },
      { id: "ai-4", title: "MLOps, Model Deployment & Optimization", desc: "Deploy neural nets for inference, write REST APIs for prediction outputs, and optimize models (quantization/ONNX).", duration: "2 Weeks", resources: ["ONNX runtime model exports", "FastAPI model prediction endpoints"] }
    ]
  },
  {
    id: "dsa",
    title: "Algorithms & Practice",
    duration: "4-6 Weeks",
    description: "Master patterns for Tier-1 coding interviews: from sliding windows to dynamic programming.",
    color: "cyan",
    milestones: [
      { id: "dsa-1", title: "Arrays, HashMaps & Two Pointers", desc: "Learn to reduce O(N^2) checks to O(N) using optimal sliding window boundaries.", duration: "1 Week", resources: ["Fixed vs Dynamic window patterns", "Map frequencies frequency counts"] },
      { id: "dsa-2", title: "Graphs, Cycles & Topological Sort", desc: "Cycle detection inside directed dependency graphs using Kahn's BFS algorithm.", duration: "1.5 Weeks", resources: ["Kahn's Algorithm theory", "DFS recursive backtracks"] },
      { id: "dsa-3", title: "Dynamic Programming Patterns", desc: "Build optimized grid memoization models for knapsack and subsequence constraints.", duration: "2 Weeks", resources: ["Bottom-up grid state compression", "Iterative DP vs Memoization"] }
    ]
  },
  {
    id: "sysdesign",
    title: "Scalable System Design",
    duration: "3-4 Weeks",
    description: "Architect distributed systems handling millions of QPS, failovers, and caching strategies.",
    color: "indigo",
    milestones: [
      { id: "sys-1", title: "Consistent Hashing Ring & Hot Spots", desc: "Scale database and caches with virtual nodes to balance node distributions.", duration: "1 Week", resources: ["Virtual server replication ring", "MD5 ring node hashes"] },
      { id: "sys-2", title: "Distributed Databases & Sharding", desc: "Handle replication lag, leader elections, and key partition strategies.", duration: "1 Week", resources: ["CAP theorem trade-offs", "Primary-Secondary database sync"] },
      { id: "sys-3", title: "Message Queues & Event Pipelines", desc: "Optimize high-throughput ingestion rates using event-driven architectures.", duration: "1 Week", resources: ["Kafka topic partition logic", "At-least-once message delivery"] }
    ]
  }
];

const MASTERY_CHECKLIST = [
  "Review key syntax concepts and underlying time & space complexity.",
  "Implement the core algorithmic pattern without looking at boilerplate code.",
  "Verify edge cases (empty states, boundary overflows, concurrency locks)."
];

const STRATEGY_PHASES = [
  { title: "Phase 1: Pattern Recognition", desc: "DSA is not about memorizing 500 questions. Focus on the 14 core patterns (Sliding Window, Two Pointers, Monotonic Stack, Backtracking, Tree BFS/DFS)." },
  { title: "Phase 2: Scalable Architecture", desc: "Practice end-to-end design: compute requirements, choose SQL vs NoSQL, structure caching rings, and evaluate failover strategies." },
  { title: "Phase 3: Behavioral Storytelling", desc: "Structure experiences using the STAR method. Focus on ownership, difficult stakeholder negotiations, and post-mortem incident learnings." }
];

const BLUEPRINT_PILLARS = [
  { title: "Pillar 1: Data Structures & Algorithms", desc: "Master pattern recognition across 14 high-frequency categories: Sliding Window, Two Pointers, Monotonic Stacks, and Dynamic Programming." },
  { title: "Pillar 2: Distributed System Design", desc: "Architect resilient systems with horizontal scaling, CAP theorem trade-offs, consistent hashing rings, and asynchronous message queues." },
  { title: "Pillar 3: Low-Level Object Oriented Design", desc: "Clean code architecture, SOLID principles, design patterns (Factory, Observer, Strategy), and multi-threaded synchronization." },
  { title: "Pillar 4: Behavioral & Culture Alignment", desc: "Draft 5 structured STAR-format stories highlighting conflict resolution, difficult trade-offs, and technical leadership." }
];

function loadCompletedMilestones() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function getCompletedCountForTrack(track, completedMilestones) {
  let count = 0;
  for (const milestone of track.milestones) {
    if (completedMilestones[milestone.id]) count += 1;
  }
  return count;
}

function RoadmapModal({ onClose, badges, title, subtitle, footerAction, children }) {
  return (
    <div className="roadmap-modal-overlay" onClick={onClose}>
      <div className="modal roadmap-modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal-top-bar">
          <div className="modal-badge-group">{badges}</div>
          <button type="button" onClick={onClose} className="modal-icon-close" title="Close Modal"><X className="h-4 w-4" /></button>
        </div>
        <h2>{title}</h2>
        <p className="modal-subtitle">{subtitle}</p>
        {children}
        <div className="modal-actions-footer">
          {footerAction}
          <button type="button" onClick={onClose} className="modal-close-btn">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function RoadmapView({ onBackToDashboard }) {
  const [activeTrack, setActiveTrack] = useState("frontend");
  const [search, setSearch] = useState("");
  const [completedMilestones, setCompletedMilestones] = useState(loadCompletedMilestones());
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [trackModal, setTrackModal] = useState(null);
  const [openBlueprint, setOpenBlueprint] = useState(false);
  const [openTimeline, setOpenTimeline] = useState(false);

  // Save completed milestones to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedMilestones));
  }, [completedMilestones]);

  // Load saved milestones from the backend API on first mount
  useEffect(() => {
    apiRequest("/api/roadmap/milestones")
      .then((data) => {
        if (data.completedMilestones && Object.keys(data.completedMilestones).length > 0) {
          setCompletedMilestones(data.completedMilestones);
        }
      })
      .catch(() => {}); // Ignore API errors and keep local state
  }, []);

  // Close any open modal when the user presses Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedMilestone(null);
        setGuidanceOpen(false);
        setTrackModal(null);
        setOpenBlueprint(false);
        setOpenTimeline(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleMilestone = (milestoneId) => {
    const nextValue = !completedMilestones[milestoneId];
    setCompletedMilestones({ ...completedMilestones, [milestoneId]: nextValue });
    apiRequest(`/api/roadmap/milestones/${encodeURIComponent(milestoneId)}`, {
      method: "PUT",
      body: JSON.stringify({ completed: nextValue })
    }).catch(() => {}); // Ignore API errors; local state is already updated
  };

  const currentTrack = ROADMAP_TRACKS.find((track) => track.id === activeTrack);
  const searchQuery = search.toLowerCase();
  const filteredMilestones = currentTrack.milestones.filter(
    (milestone) => milestone.title.toLowerCase().includes(searchQuery) || milestone.desc.toLowerCase().includes(searchQuery)
  );

  // Count total milestones across all tracks and how many are completed
  let totalMilestones = 0;
  for (const track of ROADMAP_TRACKS) {
    totalMilestones += track.milestones.length;
  }
  let completedCount = 0;
  for (const milestoneId in completedMilestones) {
    if (completedMilestones[milestoneId]) completedCount += 1;
  }
  let overallProgress = 0;
  if (totalMilestones > 0) {
    overallProgress = Math.round((completedCount / totalMilestones) * 100);
  }

  return (
    <div className="roadmap-container">
      <div className="glow-blur-top" />
      <div className="glow-blur-bottom" />

      <header className="roadmap-header">
        <div className="header-left">
          <button onClick={onBackToDashboard} className="back-button"><ArrowLeft className="h-3.5 w-3.5" /> Dashboard</button>
          <span className="divider-slash">/</span>
          <div className="title-badge-group">
            <div className="title-icon-container"><Map className="h-4 w-4" /></div>
            <h1 className="roadmap-title">Tech Masterclass Roadmap</h1>
          </div>
        </div>

        <div className="header-right">
          <span className="stats-label">Total Milestones Achieved:</span>
          <span className="stats-value-badge">{completedCount} / {totalMilestones} ({overallProgress}%)</span>
        </div>
      </header>

      <main className="roadmap-main">
        <div className="intro-banner">
          <div className="intro-content">
            <div className="banner-badges">
              <button type="button" onClick={() => setOpenBlueprint(true)} className="banner-badge-cyan clickable-banner-badge" title="Click to open Preparation Blueprint Modal">Preparation Blueprint</button>
              <button type="button" onClick={() => setOpenTimeline(true)} className="banner-badge-indigo clickable-banner-badge" title="Click to open Interactive Timeline Modal">Interactive Timeline</button>
              <button type="button" onClick={() => setGuidanceOpen(true)} className="banner-modal-trigger-btn"><Sparkles className="h-3.5 w-3.5" /> Open Strategy Modal</button>
            </div>
            <h2 className="banner-heading">Your Career Prep Roadmap</h2>
            <p className="banner-description">
              Follow this step-by-step master plan designed by veteran interviewers. Track your milestones dynamically to monitor your interview readiness.
            </p>
          </div>

          <div className="progress-card">
            <div className="progress-card-info">
              <span>Overall Progress</span>
              <span className="progress-percent-label">{overallProgress}%</span>
            </div>
            <div className="progress-track-bg">
              <div className="progress-bar-fill" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>
        </div>

        <div className="tabs-container">
          {ROADMAP_TRACKS.map((track) => {
            const isActive = activeTrack === track.id;
            const completedInTrack = getCompletedCountForTrack(track, completedMilestones);
            const trackProgress = Math.round((completedInTrack / track.milestones.length) * 100);
            return (
              <button
                key={track.id}
                onClick={() => setActiveTrack(track.id)}
                className={`tab-button ${isActive ? "tab-button-active" : "tab-button-inactive"}`}
              >
                <span>{track.title}</span>
                <span className={`tab-badge ${isActive ? "tab-badge-active" : "tab-badge-inactive"}`}>{trackProgress}%</span>
              </button>
            );
          })}
        </div>

        <div className="content-grid">
          <div className="timeline-column">
            <div className="roadmap-search-wrapper">
              <Search className="h-4 w-4 icon-cyan" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${currentTrack.title} milestones...`}
                className="roadmap-search-input"
              />
              {search && <button type="button" onClick={() => setSearch("")} className="roadmap-search-clear" title="Clear search">✕</button>}
            </div>

            {filteredMilestones.length > 0 && filteredMilestones.map((milestone, index) => {
              const isCompleted = Boolean(completedMilestones[milestone.id]);
              return (
                <div key={milestone.id} className="milestone-item">
                  <button
                    onClick={() => toggleMilestone(milestone.id)}
                    className={`milestone-node ${isCompleted ? "node-active" : "node-inactive"}`}
                    title={isCompleted ? "Mark as Incomplete" : "Mark as Achieved"}
                  >
                    {isCompleted ? <CheckCircle2 className="h-4 w-4 stroke-[3]" /> : <Circle className="h-3 w-3" />}
                  </button>

                  <div className={`milestone-card ${isCompleted ? "milestone-card-active" : ""}`}>
                    <div className="card-top">
                      <div>
                        <div className="milestone-tag-row">
                          <span className="milestone-badge-number">Milestone 0{index + 1}</span>
                          <span className="duration-tag"><Clock className="h-3 w-3" /> {milestone.duration}</span>
                        </div>
                        <h3 className={`milestone-title ${isCompleted ? "title-line-through" : ""}`}>{milestone.title}</h3>
                        <p className="milestone-desc">{milestone.desc}</p>
                      </div>

                      <div className="milestone-action-group">
                        <button type="button" onClick={() => setSelectedMilestone(milestone)} className="milestone-modal-btn"><BookOpen className="h-3.5 w-3.5" /> Open Modal</button>
                        <button
                          type="button"
                          onClick={() => toggleMilestone(milestone.id)}
                          className={`milestone-action-btn ${isCompleted ? "action-btn-complete" : "action-btn-incomplete"}`}
                        >
                          {isCompleted ? "Done" : "Mark Achieved"}
                        </button>
                      </div>
                    </div>

                    <div className="resources-divider">
                      <h4 className="resources-heading">Key Study Areas:</h4>
                      <div className="resources-grid">
                        {milestone.resources.map((resource, resourceIndex) => (
                          <div key={resourceIndex} className="resource-item">
                            <Terminal className="h-3.5 w-3.5 resource-icon" />
                            <span className="resource-text">{resource}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredMilestones.length === 0 && (
              <div className="roadmap-no-milestones">
                <p>No milestones match "<strong>{search}</strong>"</p>
                <button type="button" onClick={() => setSearch("")} className="modal-action-btn incomplete">Clear Search</button>
              </div>
            )}
          </div>

          <div className="sidebar-column">
            <div className="sidebar-box">
              <div className="sidebar-box-header-row">
                <h3 className="sidebar-box-heading"><Compass className="h-4 w-4 icon-cyan" /> Prep Guidance</h3>
                <button type="button" onClick={() => setGuidanceOpen(true)} className="sidebar-open-modal-link">Open Modal</button>
              </div>
              <p className="sidebar-box-desc">
                Consistency beats cramming. Dedicate 2-3 hours daily. Complete all modules step-by-step, starting with algorithms, moving to distributed database design, and finishing with mock storytelling templates.
              </p>
              <div className="sidebar-alert-box">
                <Sparkles className="h-5 w-5 icon-cyan" />
                <div>
                  <h4 className="alert-heading">Daily Streak Active</h4>
                  <p className="alert-desc">Solve a problem every day to maintain streak multiplier multipliers.</p>
                </div>
              </div>
            </div>

            <div className="sidebar-box">
              <div className="sidebar-box-header-row">
                <h3 className="sidebar-box-heading"><Shield className="h-4 w-4 icon-indigo" /> Roadmap Overview</h3>
              </div>
              <div className="sidebar-list">
                {ROADMAP_TRACKS.map((track) => {
                  const completed = getCompletedCountForTrack(track, completedMilestones);
                  return (
                    <div key={track.id} className="sidebar-list-row clickable-track-row" onClick={() => setTrackModal(track)}>
                      <span className="sidebar-list-label">{track.title}</span>
                      <div className="sidebar-list-right-group">
                        <span className="sidebar-list-badge">{completed} / {track.milestones.length}</span>
                        <button type="button" onClick={(event) => { event.stopPropagation(); setTrackModal(track); }} className="track-row-modal-btn">Open Modal</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {selectedMilestone && (
          <RoadmapModal
            onClose={() => setSelectedMilestone(null)}
            title={selectedMilestone.title}
            subtitle={selectedMilestone.desc}
            badges={
              <>
                <span className="modal-badge-pill cyan">{currentTrack.title}</span>
                <span className="modal-badge-pill time"><Clock className="h-3 w-3" />{selectedMilestone.duration}</span>
                {completedMilestones[selectedMilestone.id] ? (
                  <span className="modal-badge-pill complete"><Check className="h-3 w-3" /> Achieved</span>
                ) : (
                  <span className="modal-badge-pill inprogress">In Progress</span>
                )}
              </>
            }
            footerAction={
              <button
                type="button"
                onClick={() => toggleMilestone(selectedMilestone.id)}
                className={`modal-action-btn ${completedMilestones[selectedMilestone.id] ? "complete" : "incomplete"}`}
              >
                {completedMilestones[selectedMilestone.id] ? "Mark as Incomplete" : "Mark as Achieved"}
              </button>
            }
          >
            <div className="modal-content-section">
              <h4>Core Study Syllabus & Cheatsheets</h4>
              <div className="modal-resources-cards">
                {selectedMilestone.resources.map((resource, index) => (
                  <div key={index} className="modal-resource-card">
                    <Terminal className="h-4 w-4 icon-cyan" />
                    <span>{resource}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-content-section">
              <h4>Mastery Action Items</h4>
              <ul className="modal-checklist">
                {MASTERY_CHECKLIST.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </div>
          </RoadmapModal>
        )}

        {guidanceOpen && (
          <RoadmapModal
            onClose={() => setGuidanceOpen(false)}
            title="Prep Strategy & Masterclass Blueprint"
            subtitle="A structured, battle-tested framework to conquer high-bar technical interviews."
            badges={
              <>
                <span className="modal-badge-pill cyan">Strategy Blueprint</span>
                <span className="modal-badge-pill indigo">PrepOS Guide</span>
              </>
            }
          >
            <div className="modal-grid-strategies">
              {STRATEGY_PHASES.map((phase) => (
                <div key={phase.title} className="strategy-card">
                  <h4>{phase.title}</h4>
                  <p>{phase.desc}</p>
                </div>
              ))}
            </div>
          </RoadmapModal>
        )}

        {trackModal && (
          <RoadmapModal
            onClose={() => setTrackModal(null)}
            title={trackModal.title}
            subtitle={trackModal.description}
            badges={
              <>
                <span className="modal-badge-pill cyan">Track Overview</span>
                <span className="modal-badge-pill time"><Clock className="h-3 w-3" />{trackModal.duration}</span>
              </>
            }
            footerAction={
              <button type="button" onClick={() => { setActiveTrack(trackModal.id); setTrackModal(null); }} className="modal-action-btn complete">Switch to this Track</button>
            }
          >
            <div className="modal-content-section">
              <h4>All Milestones in this Track ({trackModal.milestones.length})</h4>
              <div className="track-modal-milestones-list">
                {trackModal.milestones.map((milestone, milestoneIndex) => {
                  const isMilestoneCompleted = Boolean(completedMilestones[milestone.id]);
                  return (
                    <div key={milestone.id} className="track-modal-milestone-item">
                      <div className="track-modal-item-left">
                        <span className="track-modal-num">0{milestoneIndex + 1}</span>
                        <div>
                          <div className="track-modal-item-title">{milestone.title}</div>
                          <div className="track-modal-item-desc">{milestone.duration}</div>
                        </div>
                      </div>
                      <span className={`track-modal-status-badge ${isMilestoneCompleted ? "completed" : "pending"}`}>
                        {isMilestoneCompleted ? "Achieved" : "Pending"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </RoadmapModal>
        )}

        {openBlueprint && (
          <RoadmapModal
            onClose={() => setOpenBlueprint(false)}
            title="Preparation Blueprint"
            subtitle="A structured, battle-tested curriculum designed to take you from foundational concepts to Tier-1 interview readiness."
            badges={
              <>
                <span className="modal-badge-pill cyan">Preparation Blueprint</span>
                <span className="modal-badge-pill indigo">4-Phase Framework</span>
              </>
            }
          >
            <div className="modal-content-section">
              <h4>Mastery Curriculum Pillars</h4>
              <div className="modal-grid-strategies">
                {BLUEPRINT_PILLARS.map((pillar) => (
                  <div key={pillar.title} className="strategy-card">
                    <h4>{pillar.title}</h4>
                    <p>{pillar.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </RoadmapModal>
        )}

        {openTimeline && (
          <RoadmapModal
            onClose={() => setOpenTimeline(false)}
            title={`Interactive Timeline — ${currentTrack.title}`}
            subtitle="Step-by-step chronological roadmap. Click any milestone to toggle achievement status directly in this modal."
            badges={
              <>
                <span className="modal-badge-pill cyan">Interactive Timeline</span>
                <span className="modal-badge-pill time"><Clock className="h-3 w-3" />{currentTrack.duration}</span>
              </>
            }
          >
            <div className="modal-content-section">
              <h4>Chronological Milestone Journey</h4>
              <div className="timeline-modal-list">
                {currentTrack.milestones.map((milestone, index) => {
                  const isDone = Boolean(completedMilestones[milestone.id]);
                  return (
                    <div key={milestone.id} className="timeline-modal-row">
                      <div className="timeline-modal-left">
                        <button
                          type="button"
                          onClick={() => toggleMilestone(milestone.id)}
                          className={`timeline-modal-step-btn ${isDone ? "done" : ""}`}
                          title="Toggle Milestone Completion"
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : `0${index + 1}`}
                        </button>
                        <div>
                          <div className={`timeline-modal-title ${isDone ? "achieved" : ""}`}>{milestone.title}</div>
                          <div className="timeline-modal-duration"><Clock className="h-3 w-3" />{milestone.duration}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMilestone(milestone.id)}
                        className={`modal-action-btn modal-action-btn-sm ${isDone ? "complete" : "incomplete"}`}
                      >
                        {isDone ? "Done" : "Mark Achieved"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </RoadmapModal>
        )}
      </main>
    </div>
  );
}
