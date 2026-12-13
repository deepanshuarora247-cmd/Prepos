import React, { useState } from "react";
import { Calendar, CheckCircle2, Target, Bell, X, ArrowRight } from "lucide-react";
import "./PrepPlanSchedulerModal.css";

const COMPANIES = [
  { value: "Meta", label: "Meta (Facebook)" },
  { value: "Google", label: "Google" },
  { value: "Amazon", label: "Amazon" },
  { value: "Apple", label: "Apple" },
  { value: "OpenAI", label: "OpenAI" },
  { value: "Uber", label: "Uber" },
];

const ROLES = [
  "Senior Fullstack Engineer",
  "Backend Software Engineer",
  "System Architect",
  "Frontend Lead",
];

const INTENSITIES = [
  { label: "Casual", hours: 1, desc: "1h / day (Light)" },
  { label: "Balanced", hours: 2.5, desc: "2.5h / day (Recommended)" },
  { label: "Intensive", hours: 4, desc: "4h / day (Bootcamp)" },
];

const TIME_SLOTS = [
  "Morning (8:00 AM - 10:30 AM)",
  "Evening (7:00 PM - 9:30 PM)",
  "Late Night (10:00 PM - 12:30 AM)",
];

const ROADMAP_WEEKS = [
  { title: "Week 1: Core DSA Patterns", topics: "Arrays, Sliding Window, DP", toneClass: "tone-text-emerald" },
  { title: "Week 2: High-Scale System Design", topics: "Caching, Microservices, DBs", toneClass: "tone-text-indigo" },
  { title: "Week 3: STAR Behavioral Mocks", topics: "Mock Interviews & Outages", toneClass: "tone-text-amber" },
];

// Shared styling for all dropdown select inputs
const SELECT_CLASS = "bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer";

export default function PrepPlanSchedulerModal({ isOpen, onClose, onStartPractice }) {
  const [targetCompany, setTargetCompany] = useState("Meta");
  const [targetRole, setTargetRole] = useState("Senior Fullstack Engineer");
  const [intensity, setIntensity] = useState("Balanced");
  const [dailyGoalHours, setDailyGoalHours] = useState(2.5);
  const [prepTimeSlot, setPrepTimeSlot] = useState("Evening (7:00 PM - 9:30 PM)");
  const [calendarSynced, setCalendarSynced] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Don't render anything when the modal is closed
  if (!isOpen) return null;

  // Update both the selected intensity label and daily study hours
  const handleSelectIntensity = (level) => {
    setIntensity(level.label);
    setDailyGoalHours(level.hours);
  };

  // Show confirmation state briefly before closing the modal
  const handleSaveSchedule = () => {
    setCalendarSynced(true);
    setTimeout(onClose, 1200);
  };

  // Close the modal and jump straight into practice mode
  const handleStartDrills = () => {
    onClose();
    onStartPractice();
  };

  return (
    <div className="plan-modal-backdrop">
      <div className="plan-modal-card">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-indigo-600/20 blur-[100px]" />

        <div className="plan-modal-header">
          <div className="plan-modal-header-left">
            <div className="q-solve-btn plan-header-icon"><Calendar className="h-5 w-5" /></div>
            <div>
              <h2>Interview Prep Plan Scheduler</h2>
              <p>Customize your weekly schedule & milestone roadmap</p>
            </div>
          </div>
          <button onClick={onClose} className="plan-modal-close-btn"><X className="h-4 w-4" /></button>
        </div>

        <div className="plan-modal-scroll-body">
          <div className="sysdesign-nodes-grid">
            <div className="plan-field-col">
              <label className="resume-field-lbl">Target Tech Company</label>
              <select value={targetCompany} onChange={(event) => setTargetCompany(event.target.value)} className={SELECT_CLASS}>
                {COMPANIES.map((company) => <option key={company.value} value={company.value}>{company.label}</option>)}
              </select>
            </div>
            <div className="plan-field-col">
              <label className="resume-field-lbl">Target Role Title</label>
              <select value={targetRole} onChange={(event) => setTargetRole(event.target.value)} className={SELECT_CLASS}>
                {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
            </div>
          </div>

          <div className="plan-section-col">
            <div className="plan-intensity-header">
              <label className="resume-field-lbl">Daily Prep Intensity</label>
              <span className="player-progress-percent">{dailyGoalHours} Hours / Day</span>
            </div>
            <div className="plan-intensity-btn-row">
              {INTENSITIES.map((level) => (
                <button
                  key={level.label}
                  onClick={() => handleSelectIntensity(level)}
                  className={`plan-intensity-option-btn ${intensity === level.label ? "active" : ""}`}
                >
                  <p className="plan-intensity-option-btn-lbl">{level.label}</p>
                  <p className="plan-intensity-option-btn-desc">{level.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="plan-field-col">
            <label className="resume-field-lbl">Preferred Daily Practice Slot</label>
            <select value={prepTimeSlot} onChange={(event) => setPrepTimeSlot(event.target.value)} className={SELECT_CLASS}>
              {TIME_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </div>

          <div className="practice-streak-card plan-section-col">
            <span className="behavioral-rewrite-header plan-roadmap-title"><Target className="h-3.5 w-3.5" /> Scheduled 3-Week Milestone Roadmap</span>
            <div className="plan-roadmap-list">
              {ROADMAP_WEEKS.map((week) => (
                <div key={week.title} className="plan-roadmap-item">
                  <span className="plan-roadmap-week-title">{week.title}</span>
                  <span className={week.toneClass}>{week.topics}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="practice-streak-card plan-reminder-row">
            <div className="plan-reminder-label">
              <Bell className="h-4 w-4 text-indigo-400" />
              <span>Enable daily reminders & sync with Google Calendar</span>
            </div>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(event) => setNotificationsEnabled(event.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-slate-900 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="plan-modal-footer">
          {calendarSynced && <div className="plan-sync-status"><CheckCircle2 className="h-4 w-4" /> Schedule Saved!</div>}
          {!calendarSynced && <span className="ide-example-label">Next Session: Today @ 7:00 PM</span>}
          <div className="plan-footer-actions">
            <button onClick={handleSaveSchedule} className="sandbox-back-btn">Save Schedule</button>
            <button onClick={handleStartDrills} className="sysdesign-audit-btn">
              Start Today's Drills <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
