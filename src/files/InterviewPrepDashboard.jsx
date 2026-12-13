import React, { useState } from "react";
import {
  Terminal, Flame, ChevronRight, ChevronDown, Clock, Play, CheckCircle2,
  Circle, Sparkles, ArrowUpRight, Bell, Settings, Search, Calendar, Plus, User, Target
} from "lucide-react";
import DsaSandboxView from "./DsaSandboxView.jsx";
import SystemDesignView from "./SystemDesignView.jsx";
import BehavioralMockView from "./BehavioralMockView.jsx";
import ResumeGraderView from "./ResumeGraderView.jsx";
import CoursesView from "./CoursesView.jsx";
import TutorialsView from "./TutorialsView.jsx";
import AptitudeView from "./AptitudeView.jsx";
import RoadmapView from "./RoadmapView.jsx";
import LeaderboardView from "./LeaderboardView.jsx";
import CodingProblems from "./CodingProblems.jsx";
import PrepPlanSchedulerModal from "./PrepPlanSchedulerModal.jsx";
import AddAgendaModal from "./addagendamodel.jsx";
import CalendarModal from "./CalendarModal.jsx";
import PracticeStreakModal, { DAILY_PRACTICE_DATA } from "./PracticeStreakModal.jsx";
import DailyStreakMilestoneModal from "./DailyStreakMilestoneModal.jsx";
import SettingsModal from "./SettingsModal.jsx";
import ProfileModal, { DEFAULT_PROFILE } from "./ProfileModal.jsx";
import { useBranch } from "./BranchContext.jsx";
import {
  getIsoDate, LOGO_CIRCLES, NAV_CATEGORIES, SEARCHABLE_ITEMS, MODULES,
  INITIAL_AGENDA, INITIAL_CALENDAR_EVENTS
} from "./dashboardData.js";
import "./InterviewPrepDashboard.css";

const getInitials = (name, fallback = "User") => (name || fallback).split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();

const readStorage = (key, fallback) => {
  try { const storedValue = localStorage.getItem(key); return storedValue ? JSON.parse(storedValue) : fallback; }
  catch { return fallback; }
};

function getGreeting(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

const AGENDA_TYPE_TONE = { Technical: "tone-indigo", Career: "tone-amber" };
const AVATAR_COLOR_CLASS = { "bg-indigo-500": "agenda-avatar-indigo", "bg-amber-500": "agenda-avatar-amber" };

function PrepOsLogo({ className, onClick }) {
  return (
    <div className={className} onClick={onClick}>
      <svg viewBox="0 0 58 34">{LOGO_CIRCLES.map((circle, index) => <circle key={index} cx={circle.cx} cy={circle.cy} r="7.5" fill="none" stroke={circle.stroke} strokeWidth="2.8" className={circle.className} />)}</svg>
      <span>PrepOS</span>
    </div>
  );
}

function BranchDropdown() {
  const { branch, setBranch } = useBranch();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="branch-dropdown-wrapper" onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
      <div className="branch-dropdown-trigger"><span>{branch}</span><ChevronDown className={`branch-chevron ${isOpen ? "open" : ""}`} /></div>
      <p className="branch-dropdown-text">Selected: {branch}</p>
      {isOpen && (
        <div className="branch-dropdown-menu">
          {["CSE", "AI", "IT"].map((branchOption) => (
            <div key={branchOption} className={`branch-dropdown-item ${branch === branchOption ? "active" : ""}`} onClick={() => { setBranch(branchOption); setIsOpen(false); }}>
              <span>{branchOption}</span>{branch === branchOption && <span className="branch-check">✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NavCategoryDropdownItem({ category, isActive, onSelectCategory, onSelectItem }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="nav-category-dropdown" onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
      <button type="button" className={`category-tab ${isActive ? "active" : ""}`} onClick={() => onSelectCategory(category.id)}>
        <span>{category.label}</span><ChevronDown className={`category-chevron ${isOpen ? "open" : ""}`} />
        {isActive && <div className="category-indicator" />}
      </button>
      <div className={`nav-dropdown-menu ${isOpen ? "show" : ""}`}>
        <div className="nav-dropdown-header">{category.label}</div>
        {category.items.map((item, index) => (
          <div key={index} className="nav-dropdown-item" onClick={(event) => { event.stopPropagation(); onSelectItem(item); setIsOpen(false); }}><span>{item.label}</span></div>
        ))}
      </div>
    </div>
  );
}

function WebsiteSearch({ onOpenView, onOpenTutorial }) {
  const [search, setSearch] = useState("");
  const query = search.toLowerCase();
  const filteredItems = SEARCHABLE_ITEMS.filter((item) => item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query));
  return (
    <div className="search-bar-wrapper">
      <div className="search-bar">
        <Search className="h-3.5 w-3.5 search-icon" />
        <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses, practice, roadmap..." className="search-nav-input" />
        {search && <button type="button" onClick={() => setSearch("")} className="search-clear-btn" title="Clear search">✕</button>}
      </div>
      {search.trim() !== "" && (
        <div className="search-results-popover">
          {filteredItems.length > 0 ? filteredItems.map((item, index) => (
            <div key={index} className="search-result-row" onClick={() => { if (item.tutorialId) onOpenTutorial(item.tutorialId); else onOpenView(item.view); setSearch(""); }}>
              <span className="search-result-name">{item.name}</span><span className="search-result-tag">{item.category}</span>
            </div>
          )) : <div className="search-result-empty">No results found for "{search}"</div>}
        </div>
      )}
    </div>
  );
}

function StreakRing({ value, goal }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - Math.min(value / goal, 1) * circumference;
  return (
    <div className="streak-ring-container">
      <svg className="streak-ring-svg">
        <circle cx="48" cy="48" r={radius} className="streak-ring-circle-bg" />
        <circle cx="48" cy="48" r={radius} className="streak-ring-circle-fill" strokeDasharray={circumference} strokeDashoffset={progressOffset} />
      </svg>
      <div className="streak-ring-text"><span className="streak-ring-value">{value}</span><span className="streak-ring-label">day streak</span></div>
    </div>
  );
}

function ModuleCard({ module, onClick }) {
  const Icon = module.icon;
  return (
    <button onClick={onClick} className={`module-card accent-${module.accent} glow-${module.accent}`}>
      <div className="module-card-ambient-glow" />
      <div className="module-card-header">
        <div className="module-card-icon-container"><Icon className={`module-card-icon tone-text-${module.accent}`} /></div>
        <span className={`module-card-badge tone-${module.accent}`}>{module.completion}%</span>
      </div>
      <h3 className="module-card-title">{module.title}</h3>
      <p className="module-card-subtitle">{module.subtitle}</p>
      <div className="module-card-progress-bar"><div className="module-card-progress-fill" style={{ width: `${module.completion}%` }} /></div>
      <div className="module-card-footer"><span className="module-card-stat">{module.stat}</span><ArrowUpRight className="module-card-arrow" /></div>
    </button>
  );
}

function AgendaItem({ item, isLast, onToggleDone }) {
  return (
    <div className="agenda-item">
      {!isLast && <span className="agenda-item-line" />}
      <div className={`agenda-item-avatar ${AVATAR_COLOR_CLASS[item.avatarColor] || "agenda-avatar-purple"}`}>{getInitials(item.withWho, "Prep")}</div>
      <div className="agenda-item-body">
        <div className="agenda-item-title-row">
          <p className={`agenda-item-title ${item.done ? "done" : ""}`}>{item.title}</p>
          <button type="button" onClick={() => { if (onToggleDone) onToggleDone(item.id); }} className="agenda-item-done-btn" title={item.done ? "Mark as pending" : "Mark as completed"}>
            {item.done ? <CheckCircle2 className="h-4 w-4 shrink-0 agenda-icon-done" /> : <Circle className="h-4 w-4 shrink-0 agenda-icon-pending" />}
          </button>
        </div>
        <div className="agenda-item-meta-row">
          <span className="agenda-item-time"><Clock className="h-3 w-3" />{item.day} · {item.time}</span>
          <span className={`agenda-item-type ${AGENDA_TYPE_TONE[item.type] || "tone-purple"}`}>{item.type}</span>
        </div>
      </div>
    </div>
  );
}

function QuestionTerminal({ onSolveNow }) {
  return (
    <div className="question-terminal-box">
      <div className="terminal-titlebar">
        <div className="terminal-window-buttons"><span className="terminal-dot-red" /><span className="terminal-dot-yellow" /><span className="terminal-dot-green" /></div>
        <div className="terminal-filename"><Terminal className="h-3 w-3" />question-of-the-day.ts</div>
        <span className="terminal-badge">Medium</span>
      </div>
      <div className="terminal-code-body">
        <div className="terminal-line"><span className="terminal-line-num">01</span><span className="terminal-code-comment">/**</span></div>
        <div className="terminal-line"><span className="terminal-line-num">02</span><span className="terminal-code-comment"> * Longest Substring Without Repeating Characters</span></div>
        <div className="terminal-line"><span className="terminal-line-num">03</span><span className="terminal-code-comment"> * Given a string s, find the length of the longest</span></div>
        <div className="terminal-line"><span className="terminal-line-num">04</span><span className="terminal-code-comment"> * substring without repeating characters.</span></div>
        <div className="terminal-line"><span className="terminal-line-num">05</span><span className="terminal-code-comment"> */</span></div>
        <div className="terminal-line terminal-line-gap"><span className="terminal-line-num">06</span><span className="terminal-code-indent-1"><span className="terminal-code-keyword">function</span> <span className="terminal-code-function">lengthOfLongestSubstring</span><span className="terminal-code-symbol">(</span><span className="terminal-code-variable">s</span><span className="terminal-code-type">: string</span><span className="terminal-code-symbol">)</span><span className="terminal-code-symbol">: number {"{"}</span></span></div>
        <div className="terminal-line"><span className="terminal-line-num">07</span><span className="terminal-code-indent-2"><span className="terminal-code-keyword">const</span> <span className="terminal-code-variable">seen</span> <span className="terminal-code-symbol">=</span> <span className="terminal-code-keyword">new</span> <span className="terminal-code-function">Set</span><span className="terminal-code-type">&lt;string&gt;();</span></span></div>
        <div className="terminal-line"><span className="terminal-line-num">08</span><span className="terminal-code-indent-2"><span className="terminal-code-keyword">let</span> <span className="terminal-code-variable">left</span> <span className="terminal-code-symbol">=</span> <span className="terminal-code-string">0</span><span className="terminal-code-symbol">,</span> <span className="terminal-code-variable">best</span> <span className="terminal-code-symbol">=</span> <span className="terminal-code-string">0</span><span className="terminal-code-symbol">;</span></span></div>
        <div className="terminal-line"><span className="terminal-line-num">09</span><span className="terminal-code-indent-2"><span className="terminal-code-comment">// two-pointer sliding window -&gt;</span></span></div>
        <div className="terminal-line"><span className="terminal-line-num">10</span><span className="terminal-code-indent-1"><span className="terminal-code-symbol">{"}"}</span></span></div>
        <div className="terminal-cursor-prompt"><span className="terminal-symbol">$</span><span className="terminal-cursor">▍</span><span className="terminal-cursor-text">awaiting your solution...</span></div>
      </div>
      <div className="terminal-footer">
        <div className="terminal-meta"><span>Acceptance 34.2%</span><span className="terminal-meta-dot" /><span>Companies: Meta, Amazon, Google</span></div>
        <button onClick={onSolveNow} className="terminal-action-btn"><Play className="h-3.5 w-3.5" fill="currentColor" />Solve now</button>
      </div>
    </div>
  );
}

export default function InterviewPrepDashboard() {
  const { branch } = useBranch();
  const [activeView, setActiveView] = useState("dashboard");
  const [initialQuestionId, setInitialQuestionId] = useState(null);
  const [initialCategory, setInitialCategory] = useState("All");
  const [initialTutorialId, setInitialTutorialId] = useState(null);
  const [overlay, setOverlay] = useState(null);

  const [profile, setProfile] = useState({ ...DEFAULT_PROFILE, ...readStorage("prepos_user_profile_v1", {}) });
  const [agendaItems, setAgendaItems] = useState(readStorage("prepos_agenda_items_v1", INITIAL_AGENDA));
  const [customCalendarEvents, setCustomCalendarEvents] = useState(readStorage("prepos_custom_calendar_events_v1", INITIAL_CALENDAR_EVENTS));

  const closeOverlay = () => setOverlay(null);
  const toggleOverlay = (name) => setOverlay(overlay === name ? null : name);
  const backToDashboard = () => setActiveView("dashboard");

  const openView = (viewName) => {
    closeOverlay();
    if (viewName === "dsa") { setInitialQuestionId(null); setInitialCategory("All"); }
    else if (viewName === "tutorials") { setInitialTutorialId(null); }
    setActiveView(viewName);
  };
  const openDsa = (questionId = null, category = "All") => {
    closeOverlay(); setInitialQuestionId(questionId); setInitialCategory(category); setActiveView("dsa");
  };
  const openTutorial = (tutorialId = null) => {
    closeOverlay(); setInitialTutorialId(tutorialId); setActiveView("tutorials");
  };
  const handleSelectNavItem = (item) => {
    if (item.action === "dsa") openDsa(null, item.category || "All");
    else if (item.action === "tutorials") openTutorial(item.tutorialId || null);
    else openView(item.action);
  };

  // Render full-page feature views when the user navigates away from the dashboard
  if (activeView === "dsa") return <DsaSandboxView onBackToDashboard={backToDashboard} initialQuestionId={initialQuestionId} initialCategory={initialCategory} />;
  if (activeView === "tutorials") {
    return (
      <TutorialsView
        onBackToDashboard={backToDashboard} initialTutorialId={initialTutorialId}
        onNavigateToDsa={openDsa}
        onNavigateToSysDesign={() => openView("sysdesign")} onNavigateToBehavioral={() => openView("behavioral")}
      />
    );
  }
  if (activeView === "sysdesign") return <SystemDesignView onBackToDashboard={backToDashboard} />;
  if (activeView === "behavioral") return <BehavioralMockView onBackToDashboard={backToDashboard} />;
  if (activeView === "resume") return <ResumeGraderView onBackToDashboard={backToDashboard} />;
  if (activeView === "courses") return <CoursesView onBackToDashboard={backToDashboard} />;
  if (activeView === "aptitude") return <AptitudeView onBackToDashboard={backToDashboard} />;
  if (activeView === "leaderboard") return <LeaderboardView onBackToDashboard={backToDashboard} />;
  if (activeView === "roadmap") return <RoadmapView onBackToDashboard={backToDashboard} />;

  const handleUpdateProfile = (nextProfile) => {
    setProfile(nextProfile);
    localStorage.setItem("prepos_user_profile_v1", JSON.stringify(nextProfile));
  };

  const handleToggleAgendaDone = (itemId) => {
    const updated = agendaItems.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item));
    setAgendaItems(updated);
    localStorage.setItem("prepos_agenda_items_v1", JSON.stringify(updated));
  };

  const handleAddAgendaEvent = (newEvent) => {
    // Format the event date as Today, Tomorrow, or a short month/day label
    let dayLabel = "Scheduled";
    if (newEvent.date === getIsoDate(0)) dayLabel = "Today";
    else if (newEvent.date === getIsoDate(1)) dayLabel = "Tomorrow";
    else if (newEvent.date) {
      const [year, month, day] = newEvent.date.split("-");
      if (year && month && day) dayLabel = new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
    const updatedAgenda = [{ ...newEvent, day: dayLabel, done: false }, ...agendaItems];
    setAgendaItems(updatedAgenda);
    localStorage.setItem("prepos_agenda_items_v1", JSON.stringify(updatedAgenda));
    if (newEvent.date) {
      const existingEventsForDate = customCalendarEvents[newEvent.date] || [];
      const updatedCalendarEvents = { ...customCalendarEvents, [newEvent.date]: [...existingEventsForDate, newEvent] };
      setCustomCalendarEvents(updatedCalendarEvents);
      localStorage.setItem("prepos_custom_calendar_events_v1", JSON.stringify(updatedCalendarEvents));
    }
    closeOverlay();
  };

  const greeting = getGreeting(new Date().getHours());
  const avatarGradient = profile.avatarGradient || "linear-gradient(135deg, #fb923c, #ec4899)";
  const initials = getInitials(profile.name, "User");
  const streakDays = profile.streakDays || 12;
  const startDsa = () => openDsa();

  const footerColumns = [
    { heading: "Practice Areas", links: [{ label: "DSA Sandbox", onClick: startDsa }, { label: "System Design", onClick: () => openView("sysdesign") }, { label: "Behavioral AI", onClick: () => openView("behavioral") }, { label: "Aptitude Drills", onClick: () => openView("aptitude") }] },
    { heading: "Resources", links: [{ label: "Masterclass Courses", onClick: () => openView("courses") }, { label: "Cheat Sheets", onClick: () => openTutorial() }, { label: "Prep Roadmap", onClick: () => openView("roadmap") }, { label: "Peer Leaderboard", onClick: () => openView("leaderboard") }] },
  ];
  const companyLinks = [{ href: "#about", label: "About Us" }, { href: "#careers", label: "Careers" }, { href: "#contact", label: "Contact Support" }, { href: "#github", label: "Open Source" }];
  const legalLinks = [{ href: "#privacy", label: "Privacy Policy" }, { href: "#terms", label: "Terms of Service" }, { href: "#cookies", label: "Cookies settings" }];

  return (
    <div className="dashboard-container">
      <PrepPlanSchedulerModal isOpen={overlay === "scheduler"} onClose={closeOverlay} onStartPractice={startDsa} />
      <CalendarModal isOpen={overlay === "calendar"} onClose={closeOverlay} customEvents={customCalendarEvents} />
      <AddAgendaModal isOpen={overlay === "addAgenda"} onClose={closeOverlay} onAddEvent={handleAddAgendaEvent} />
      <PracticeStreakModal isOpen={overlay === "streak"} onClose={closeOverlay} onStartPractice={startDsa} />
      <DailyStreakMilestoneModal isOpen={overlay === "milestone"} onClose={closeOverlay} onStartPractice={startDsa} streak={streakDays} />
      <SettingsModal isOpen={overlay === "settings"} onClose={closeOverlay} />
      <ProfileModal isOpen={overlay === "profileModal"} onClose={closeOverlay} profile={profile} onUpdateProfile={handleUpdateProfile} />

      <div className="dashboard-hairline" /><div className="glow-bg-1" /><div className="glow-bg-2" /><div className="glow-bg-3" />

      <div className="dashboard-inner">
        <div className="nav-header">
          <PrepOsLogo className="nav-logo" onClick={backToDashboard} />
          <WebsiteSearch onOpenView={openView} onOpenTutorial={openTutorial} />
          <div className="nav-right">
            <BranchDropdown />
            <div className="notification-wrapper">
              <button type="button" onClick={() => toggleOverlay("notifications")} className={`notification-btn ${overlay === "notifications" ? "active" : ""}`} title="Notifications">
                <Bell className="h-4 w-4" /><span className="notification-badge" />
              </button>
              {overlay === "notifications" && (
                <>
                  <div className="notification-popover-backdrop" onClick={closeOverlay} />
                  <div className="notification-popover">
                    <div className="popover-header"><div className="popover-header-title"><Bell className="h-4 w-4 tone-text-cyan" /><h3>Notifications</h3></div><span className="popover-header-badge">0 New</span></div>
                    <div className="popover-body"><div className="popover-body-icon"><Bell className="h-5 w-5" /></div><p className="popover-body-text-main">No notifications yet</p><p className="popover-body-text-sub">You're all caught up! Session reminders and practice alerts will show up here.</p></div>
                    <div className="popover-footer"><span>PrepOS Alerts</span><button type="button" onClick={closeOverlay} className="popover-dismiss-btn">Dismiss</button></div>
                  </div>
                </>
              )}
            </div>
            <button onClick={() => setOverlay("settings")} className="settings-btn" title="Settings"><Settings className="h-4 w-4" /></button>
            <div className="profile-wrapper">
              <button type="button" onClick={() => toggleOverlay("profileMenu")} className={`avatar-btn ${overlay === "profileMenu" ? "active" : ""}`} style={{ background: avatarGradient }} title={`${profile.name || "User"} (${profile.targetCompany || "Meta"} Candidate)`}>
                {initials}<span className="avatar-status-dot" />
              </button>
              {overlay === "profileMenu" && (
                <>
                  <div className="profile-popover-backdrop" onClick={closeOverlay} />
                  <div className="profile-popover">
                    <div className="profile-popover-header">
                      <div className="profile-popover-avatar" style={{ background: avatarGradient }}>{initials}</div>
                      <div className="profile-popover-user-info">
                        <div className="profile-popover-name-row"><span className="profile-popover-name">{profile.name}</span><span className="popover-header-badge tone-text-emerald">Active</span></div>
                        <div className="profile-popover-role">{profile.headline}</div>
                        <div className="profile-popover-target-badge">🎯 {profile.targetCompany} • {(profile.targetLevel || "L5").split(" - ")[0]}</div>
                      </div>
                    </div>
                    <div className="profile-popover-stats">
                      <div className="profile-popover-stat-item" onClick={() => setOverlay("milestone")} title="View Streak Milestones"><span className="profile-popover-stat-val tone-text-amber">🔥 {profile.streakDays}d</span><span className="profile-popover-stat-lbl">Streak</span></div>
                      <div className="profile-popover-stat-item" onClick={startDsa} title="Go to DSA Practice"><span className="profile-popover-stat-val tone-text-cyan">🧩 {profile.solvedCount}</span><span className="profile-popover-stat-lbl">Solved</span></div>
                      <div className="profile-popover-stat-item" onClick={() => openView("leaderboard")} title="Go to Leaderboard"><span className="profile-popover-stat-val tone-text-purple">🏆 #{profile.rank}</span><span className="profile-popover-stat-lbl">Rank</span></div>
                    </div>
                    <div className="profile-popover-menu">
                      <button type="button" onClick={() => setOverlay("profileModal")} className="profile-menu-item"><div className="profile-menu-item-left"><User className="h-4 w-4" /><span>Candidate Profile & Bio</span></div><ChevronRight className="h-3.5 w-3.5 text-slate-500" /></button>
                      <button type="button" onClick={() => setOverlay("settings")} className="profile-menu-item"><div className="profile-menu-item-left"><Target className="h-4 w-4 tone-text-amber" /><span>Target Goals & Company</span></div><ChevronRight className="h-3.5 w-3.5 text-slate-500" /></button>
                      <button type="button" onClick={() => openView("roadmap")} className="profile-menu-item"><div className="profile-menu-item-left"><Sparkles className="h-4 w-4 tone-text-indigo" /><span>Career Roadmap</span></div><ChevronRight className="h-3.5 w-3.5 text-slate-500" /></button>
                      <button type="button" onClick={() => setOverlay("streak")} className="profile-menu-item"><div className="profile-menu-item-left"><Flame className="h-4 w-4 tone-text-rose" /><span>Practice Heatmap</span></div><ChevronRight className="h-3.5 w-3.5 text-slate-500" /></button>
                    </div>
                    <div className="profile-popover-footer">
                      <button type="button" onClick={() => setOverlay("profileModal")} className="popover-dismiss-btn">Edit Full Profile</button>
                      <button type="button" onClick={closeOverlay} className="profile-popover-close-btn">Close</button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <nav className="categories-nav">
          {NAV_CATEGORIES.map((category) => (
            <NavCategoryDropdownItem key={category.id} category={category} isActive={activeView === category.id} onSelectCategory={openView} onSelectItem={handleSelectNavItem} />
          ))}
          <div className="categories-branch-slot"><BranchDropdown /></div>
        </nav>

        <div className="hero-section">
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="hero-tag">{greeting} • {branch} Track</p>
            <h1 className="hero-title">Ready to sharpen up, {profile.name ? profile.name.split(" ")[0] : "Deepanshu"}?</h1>
            <p className="hero-subtitle">You're 3 sessions from your best week yet on the <span className="hero-subtitle-highlight">{branch} Track</span>. Your next mock interview starts in <span className="hero-subtitle-highlight">2h 14m</span>.</p>
            <button onClick={() => setOverlay("scheduler")} className="hero-btn"><Calendar className="h-4 w-4" />Schedule Plan<ChevronRight className="h-4 w-4" /></button>
          </div>
          <button type="button" onClick={() => setOverlay("milestone")} className="streak-widget" title="Click to view Streak Milestones & Badges">
            <StreakRing value={streakDays} goal={30} />
            <div className="streak-details">
              <div className="streak-title-row"><p className="streak-title">Daily Interview Streak</p><ArrowUpRight className="h-3.5 w-3.5 streak-title-arrow" /></div>
              <p className="streak-desc">{streakDays >= 14 ? "14-Day Algorithm Master unlocked!" : `${14 - streakDays} days to 14-Day Algorithm Master badge`}</p>
              <div className="streak-badges-btn"><span className="streak-pulse-indicator" />Click for Milestone Journey & Badges</div>
            </div>
          </button>
        </div>

        <div className="main-grid">
          <div className="grid-col-left">
            <div className="modules-section">
              <div className="modules-header"><h2>Prep modules</h2><button onClick={startDsa} className="modules-view-all-btn">View all <ChevronRight className="h-3 w-3" /></button></div>
              <div className="modules-grid">{MODULES.map((module) => <ModuleCard key={module.id} module={module} onClick={() => openView(module.id)} />)}</div>
            </div>
            <div className="question-of-the-day-section">
              <div className="question-header"><h2>Question of the day</h2><span className="question-time-limit">Refreshes in 6h 42m</span></div>
              <QuestionTerminal onSolveNow={() => openDsa("longest-substring")} />
            </div>
          </div>

          <div className="grid-col-right">
            <div className="agenda-widget">
              <div className="agenda-header"><h2>Upcoming agenda</h2><span className="agenda-badge">{agendaItems.length} items</span></div>
              <div className="agenda-items">
                {agendaItems.length > 0
                  ? agendaItems.map((item, index) => <AgendaItem key={item.id} item={item} isLast={index === agendaItems.length - 1} onToggleDone={handleToggleAgendaDone} />)
                  : <p className="agenda-item-title agenda-empty-msg">No upcoming agenda items</p>}
              </div>
              <div className="agenda-actions">
                <button type="button" onClick={() => setOverlay("addAgenda")} className="agenda-btn-primary"><Plus className="h-3.5 w-3.5" />Add Event</button>
                <button type="button" onClick={() => setOverlay("calendar")} className="agenda-btn-secondary"><Calendar className="h-3.5 w-3.5" />View full calendar</button>
              </div>
            </div>

            <div className="practice-streak-widget">
              <div className="practice-streak-glow" />
              <div className="practice-streak-header">
                <div className="practice-streak-title-area"><div className="practice-streak-icon-box"><Flame className="h-4 w-4 practice-flame-icon" /></div><h2>Practice Streak</h2></div>
                <span className="practice-streak-badge">{DAILY_PRACTICE_DATA.currentStreak} Days</span>
              </div>
              <div className="practice-streak-grid">
                <div className="practice-streak-card">
                  <span className="practice-streak-card-title">Today's Solved</span>
                  <div className="practice-streak-card-value"><span>{DAILY_PRACTICE_DATA.today.questionsCount}</span><span className="practice-streak-goal-subtext">/ {DAILY_PRACTICE_DATA.today.goalQuestions} goal</span></div>
                </div>
                <div className="practice-streak-card"><span className="practice-streak-card-title">Focused Time</span><div className="practice-streak-time-val">1h 45m</div></div>
              </div>
              <button type="button" onClick={() => setOverlay("streak")} className="practice-streak-btn">
                <Flame className="h-3.5 w-3.5 practice-flame-icon" />View Streak & Time Analytics<ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="readiness-widget">
              <p className="readiness-title">Readiness score</p>
              <div className="readiness-score-row"><span className="readiness-value">78</span><span className="readiness-max">/ 100</span></div>
              <p className="readiness-comparison">Up 6 pts since last week</p>
              <div className="readiness-chart">{[62, 70, 65, 74, 71, 78, 78].map((score, index) => <div key={index} className="readiness-chart-bar-slot"><div className="readiness-chart-bar-fill" style={{ height: `${score}%` }} /></div>)}</div>
            </div>
          </div>
        </div>

        <CodingProblems />

        <footer className="dashboard-footer">
          <div className="footer-top">
            <div className="footer-brand">
              <PrepOsLogo className="footer-brand-logo" onClick={backToDashboard} />
              <p className="footer-brand-desc">PrepOS is an premium developer-centric environment built to help software engineers master technical loops, system design, behavioral mocks, and resume evaluation.</p>
            </div>
            {footerColumns.map((column) => (
              <div key={column.heading} className="footer-col">
                <h4>{column.heading}</h4>
                <ul>{column.links.map((link) => <li key={link.label}><button onClick={link.onClick}>{link.label}</button></li>)}</ul>
              </div>
            ))}
            <div className="footer-col">
              <h4>Company</h4>
              <ul>{companyLinks.map((link) => <li key={link.href}><a href={link.href} onClick={(event) => event.preventDefault()}>{link.label}</a></li>)}</ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span className="footer-copy">&copy; {new Date().getFullYear()} PrepOS. All rights reserved.</span>
            <div className="footer-bottom-links">{legalLinks.map((link) => <a key={link.href} href={link.href} onClick={(event) => event.preventDefault()}>{link.label}</a>)}</div>
          </div>
        </footer>
      </div>
    </div>
  );
}
