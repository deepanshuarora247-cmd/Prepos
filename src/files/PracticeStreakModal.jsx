import React, { useState } from "react";
import { Flame, Code2, CheckCircle2, Calendar, X, Target, Sparkles, Play } from "lucide-react";
import "./PracticeStreakModal.css";

export const DAILY_PRACTICE_DATA = {
  currentStreak: 12,
  streakMilestone: 30,
  today: {
    questionsCount: 6,
    goalQuestions: 5,
    timeSpentMinutes: 105,
    timeGoalMinutes: 90,
    categories: [
      { name: "Algorithms (Sliding Window & DP)", count: 3, time: "55m" },
      { name: "System Design (Rate Limiter)", count: 1, time: "25m" },
      { name: "Databases (SQL N-th Salary)", count: 1, time: "15m" },
      { name: "Behavioral (STAR Method)", count: 1, time: "10m" }
    ]
  },
  weekly: {
    totalQuestions: 38,
    totalTimeMinutes: 680,
    avgTimePerQuestion: "17.8 min",
    days: [
      { day: "Mon", date: "Aug 12", questions: 5, time: "1h 20m", minutes: 80, completed: true },
      { day: "Tue", date: "Aug 13", questions: 6, time: "1h 45m", minutes: 105, completed: true, isToday: true },
      { day: "Wed", date: "Aug 14", questions: 4, time: "1h 10m", minutes: 70, completed: true },
      { day: "Thu", date: "Aug 15", questions: 7, time: "2h 05m", minutes: 125, completed: true },
      { day: "Fri", date: "Aug 16", questions: 5, time: "1h 30m", minutes: 90, completed: true },
      { day: "Sat", date: "Aug 17", questions: 6, time: "1h 50m", minutes: 110, completed: true },
      { day: "Sun", date: "Aug 18", questions: 5, time: "1h 40m", minutes: 100, completed: true }
    ],
    difficultyBreakdown: {
      easy: { count: 14, label: "Easy", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
      medium: { count: 19, label: "Medium", color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
      hard: { count: 5, label: "Hard", color: "text-rose-400 bg-rose-500/10 border-rose-500/20" }
    }
  }
};

const TABS = [{ id: "overview", label: "Today's Session" }, { id: "history", label: "7-Day Activity Log" }];

// Convert minutes into a readable label like "1h 45m"
function formatHours(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export default function PracticeStreakModal({ isOpen, onClose, onStartPractice }) {
  const [activeTab, setActiveTab] = useState("overview");
  if (!isOpen) return null;

  const practiceData = DAILY_PRACTICE_DATA;
  const breakdown = practiceData.weekly.difficultyBreakdown;
  const difficultyItems = [breakdown.easy, breakdown.medium, breakdown.hard];
  const quickStats = [
    { label: "Questions Today", valueClass: "streak-stat-white", value: practiceData.today.questionsCount, subValue: `/ ${practiceData.today.goalQuestions}` },
    { label: "Time Applied", valueClass: "tone-text-orange", value: formatHours(practiceData.today.timeSpentMinutes) },
    { label: "Weekly Problems", valueClass: "tone-text-cyan", value: practiceData.weekly.totalQuestions },
    { label: "Weekly Time", valueClass: "tone-text-amber", value: formatHours(practiceData.weekly.totalTimeMinutes) }
  ];

  const handleStartPractice = () => {
    onClose();
    if (onStartPractice) onStartPractice();
  };

  return (
    <div className="streak-modal-backdrop" onClick={onClose}>
      <div className="streak-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-orange-600/20 blur-[100px]" />

        <div className="streak-modal-header">
          <div className="streak-header-left">
            <div className="q-solve-btn streak-header-icon"><Flame className="h-6 w-6 fill-orange-500/30 text-orange-400" /></div>
            <div>
              <div className="streak-title-row">
                <h2 className="streak-title">Practice Streak & Analytics</h2>
                <span className="popover-header-badge tone-orange">{practiceData.currentStreak} Days Active</span>
              </div>
              <p className="streak-subtitle">Detailed log of questions practiced and time applied</p>
            </div>
          </div>
          <button onClick={onClose} className="streak-modal-close-btn"><X className="h-4 w-4" /></button>
        </div>

        <div className="categories-nav streak-tabs-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`category-tab ${activeTab === tab.id ? "active" : ""}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="category-indicator" />}
            </button>
          ))}
        </div>

        <div className="streak-scroll-body">
          <div className="sysdesign-nodes-grid streak-stats-grid">
            {quickStats.map((stat) => (
              <div key={stat.label} className="practice-streak-card streak-stat-card">
                <span className="streak-stat-label">{stat.label}</span>
                <div className={`streak-stat-value ${stat.valueClass}`}>{stat.value}{stat.subValue && <span className="ide-example-label">{stat.subValue}</span>}</div>
              </div>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="streak-overview-stack">
              <div className="practice-streak-card streak-section-card">
                <div className="streak-section-header">
                  <h3 className="behavioral-rewrite-header tone-text-indigo">
                    <Code2 className="h-4 w-4" /> Today's Practiced Allocation
                  </h3>
                  <span className="player-progress-percent">{formatHours(practiceData.today.timeSpentMinutes)}</span>
                </div>
                <div className="streak-list-stack">
                  {practiceData.today.categories.map((category, index) => (
                    <div key={index} className="table-row-item streak-allocation-row">
                      <div className="streak-row-between">
                        <div className="streak-row-left">
                          <div className="cal-day-cell-today-marker streak-dot-marker" />
                          <div>
                            <span className="streak-item-title">{category.name}</span>
                            <p className="streak-item-sub">{category.count} question(s) completed</p>
                          </div>
                        </div>
                        <span className="q-api-badge tone-orange">{category.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="practice-streak-card streak-section-card">
                <h3 className="behavioral-rewrite-header streak-section-heading-mb tone-text-emerald">
                  <Target className="h-4 w-4" /> Difficulty Distribution (This Week)
                </h3>
                <div className="sysdesign-nodes-grid streak-diff-grid">
                  {difficultyItems.map((difficulty) => (
                    <div key={difficulty.label} className="table-row-item streak-diff-item">
                      <span className="streak-diff-label">{difficulty.label}</span>
                      <span className="streak-diff-count">{difficulty.count} Solved</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          {activeTab === "history" && (
            <div className="practice-streak-card streak-section-card">
              <h3 className="behavioral-rewrite-header streak-section-heading-mb tone-text-cyan">
                <Calendar className="h-4 w-4" /> Last 7 Days Time Log
              </h3>
              <div className="streak-list-stack">
                {practiceData.weekly.days.map((dayEntry, index) => (
                  <div key={index} className={`table-row-item streak-log-row ${dayEntry.isToday ? "is-today" : ""}`}>
                    <div className="streak-row-between">
                      <div className="streak-row-left">
                        <div className="sandbox-back-btn streak-day-pill">{dayEntry.day}</div>
                        <div>
                          <span className="streak-item-title is-bold">{dayEntry.date}</span>
                          <p className="streak-item-sub">{dayEntry.questions} questions solved</p>
                        </div>
                      </div>
                      <div className="streak-log-right">
                        <div className="streak-log-time-box">
                          <span className="streak-log-time">🕒 {dayEntry.time}</span>
                          <p className="streak-log-mins">{dayEntry.minutes} mins active</p>
                        </div>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="streak-modal-footer">
          <div className="streak-footer-note">
            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
            <span>18 days remaining until 30-Day Badge</span>
          </div>
          <div className="streak-footer-actions">
            <button onClick={onClose} className="sandbox-back-btn">Close</button>
            <button onClick={handleStartPractice} className="sysdesign-audit-btn streak-practice-btn">
              <Play className="h-3.5 w-3.5" fill="currentColor" /> Practice Next Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
