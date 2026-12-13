import React, { useState } from "react";
import { Flame, Shield, Award, Sparkles, Zap, Target, Trophy, Star, X, Play } from "lucide-react";
import "./DailyStreakMilestoneModal.css";

export const STREAK_MILESTONES = [
  { days: 3, title: "Rookie Starter", desc: "First 3 days of consistent practice", unlocked: true, icon: Zap, color: "text-blue-400" },
  { days: 7, title: "Consistency Grinder", desc: "1 full week of daily interview preparation", unlocked: true, icon: Flame, color: "text-amber-400" },
  { days: 14, title: "Algorithm Specialist", desc: "2 weeks of algorithmic drills (2 days left!)", unlocked: false, current: true, icon: Target, color: "text-orange-400" },
  { days: 30, title: "FAANG Ready", desc: "1 month of rigorous daily engineering workouts", unlocked: false, icon: Trophy, color: "text-emerald-400" },
  { days: 60, title: "System Architect", desc: "2 months of continuous system design & DSA", unlocked: false, icon: Star, color: "text-purple-400" },
  { days: 100, title: "Tech Titan", desc: "100 days of elite interview readiness", unlocked: false, icon: Award, color: "text-pink-400" }
];

export const BADGES_DATA = [
  { id: "first_flame", title: "First Flame", description: "Completed your very first interview practice drill", tier: "Bronze", unlocked: true, date: "Aug 02, 2026", icon: Flame, color: "from-amber-500/20 to-orange-500/20 border-orange-500/30 text-orange-400" },
  { id: "7_day_warrior", title: "7-Day Warrior", description: "Maintained a continuous 7-day interview streak", tier: "Silver", unlocked: true, date: "Aug 09, 2026", icon: Zap, color: "from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-300" },
  { id: "algo_ninja", title: "Code Ninja", description: "Solved over 25 algorithmic problems", tier: "Silver", unlocked: true, date: "Aug 11, 2026", icon: Target, color: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30 text-indigo-300" },
  { id: "shield_bearer", title: "Streak Guardian", description: "Equipped an active Streak Freeze Shield", tier: "Bronze", unlocked: true, date: "Aug 12, 2026", icon: Shield, color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400" },
  { id: "14_day_master", title: "14-Day Master", description: "Reach a 14-day streak milestone", tier: "Gold", unlocked: false, progress: "12/14 Days (85%)", icon: Award, color: "from-amber-500/10 to-yellow-500/10 border-white/10 text-neutral-400" },
  { id: "speed_demon", title: "Speed Demon", description: "Solve a Medium difficulty problem in under 15 minutes", tier: "Gold", unlocked: false, progress: "Locked", icon: Star, color: "from-rose-500/10 to-pink-500/10 border-white/10 text-neutral-400" },
  { id: "30_day_legend", title: "30-Day Legend", description: "Reach the 30-day elite FAANG ready milestone", tier: "Diamond", unlocked: false, progress: "12/30 Days", icon: Trophy, color: "from-purple-500/10 to-cyan-500/10 border-white/10 text-neutral-400" },
  { id: "grandmaster", title: "Full-Stack Titan", description: "Complete DSA, System Design, and Behavioral tracks", tier: "Diamond", unlocked: false, progress: "2/3 Tracks", icon: Sparkles, color: "from-pink-500/10 to-indigo-500/10 border-white/10 text-neutral-400" }
];

const TABS = [
  { id: "milestones", label: "Milestone Roadmap" },
  { id: "badges", label: "Achievements & Badges" }
];

// Pick the next streak goal based on the user's current streak
function getNextMilestone(streakDays) {
  if (streakDays >= 30) return 60;
  if (streakDays >= 14) return 30;
  return 14;
}

// Return badge text and CSS state classes for each milestone step
function getMilestoneStatus(milestone) {
  if (milestone.unlocked) return { statusKey: "earned", statusText: "Earned", iconClass: "is-unlocked" };
  if (milestone.current) return { statusKey: "active", statusText: "Active Goal", iconClass: "is-current" };
  return { statusKey: "locked", statusText: "Locked", iconClass: "" };
}

export default function DailyStreakMilestoneModal({ isOpen, onClose, onStartPractice, streak = 12 }) {
  const [activeTab, setActiveTab] = useState("milestones");
  const hasShield = true;
  if (!isOpen) return null; // Do not render anything when the modal is closed

  const bestStreak = Math.max(24, streak);
  const nextMilestone = getNextMilestone(streak);
  const progressPercent = Math.min(100, Math.round((streak / nextMilestone) * 100));

  const handleLockInPractice = () => {
    onClose();
    onStartPractice();
  };

  return (
    <div className="milestone-modal-backdrop" onClick={onClose}>
      {/* Stop clicks inside the card from bubbling to the backdrop */}
      <div className="milestone-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-orange-600/25 blur-[100px]" />

        <div className="milestone-modal-header">
          <div className="milestone-header-left">
            <div className="q-solve-btn milestone-header-icon"><Flame className="h-6 w-6 fill-orange-500/30 text-orange-400" /></div>
            <div>
              <div className="milestone-title-row">
                <h2 className="milestone-title">Streak Journey & Milestones</h2>
                <span className="popover-header-badge tone-orange">{streak} Days</span>
              </div>
              <p className="milestone-subtitle">Track your milestone rewards, streak freeze shields, and collectible badges</p>
            </div>
          </div>
          <button onClick={onClose} className="milestone-modal-close-btn"><X className="h-5 w-5" /></button>
        </div>

        <div className="categories-nav milestone-tabs-nav">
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

        <div className="milestone-scroll-body">
          {activeTab === "milestones" && (
            <div className="milestone-tab-stack">
              <div className="practice-streak-card milestone-goal-card">
                <div className="milestone-row-between">
                  <div className="milestone-row-inline">
                    <Trophy className="h-4 w-4 text-orange-400" />
                    <span className="milestone-goal-title">Next Goal: 14-Day Algorithm Specialist</span>
                  </div>
                  <span className="player-progress-percent">{streak} / {nextMilestone} Days</span>
                </div>
                <div className="player-progress-bar-slot milestone-progress-track">
                  <div className="player-progress-bar-fill milestone-progress-fill" style={{ width: `${progressPercent}%` }} />
                </div>
                <div className="milestone-progress-meta">
                  <span>Only <strong className="milestone-strong-white">2 more consecutive days</strong> to unlock the 14-Day Gold Trophy</span>
                  <span className="tone-text-orange">{progressPercent}% complete</span>
                </div>
              </div>

              <div className="sysdesign-nodes-grid">
                <div className="practice-streak-card milestone-feature-card">
                  <div>
                    <span className="behavioral-rewrite-header milestone-card-header tone-text-cyan">
                      <span className="milestone-inline-icon-label"><Sparkles className="h-3.5 w-3.5" /> Streak Quest</span>
                      <span className="q-api-badge milestone-status-earned">Active</span>
                    </span>
                    <p className="milestone-card-desc">Complete 1 practice drill or review session today to lock in Day 13.</p>
                  </div>
                  <button onClick={handleLockInPractice} className="sysdesign-audit-btn milestone-lockin-btn">
                    <Play className="h-3.5 w-3.5 fill-white" /> Lock In Day 13 Drill
                  </button>
                </div>

                <div className="practice-streak-card milestone-feature-card">
                  <div>
                    <span className="behavioral-rewrite-header milestone-card-header tone-text-emerald">
                      <span className="milestone-inline-icon-label"><Shield className="h-3.5 w-3.5" /> Streak Freeze Shield</span>
                      <span className={`q-api-badge ${hasShield ? "active milestone-status-earned" : ""}`}>
                        {hasShield ? "1 Ready" : "Depleted"}
                      </span>
                    </span>
                    <p className="milestone-card-desc">Automatically protects your 12-day streak if you miss a busy day.</p>
                  </div>
                  <div className="milestone-shield-footer">
                    <span>Streak Protection:</span>
                    <span className="milestone-shield-status">Active & Armed</span>
                  </div>
                </div>
              </div>

              <div className="practice-streak-card milestone-path-card">
                <h3 className="behavioral-rewrite-header milestone-path-heading">Milestone Progression Path</h3>
                <div className="milestone-path-list">
                  {STREAK_MILESTONES.map((milestone) => {
                    const Icon = milestone.icon;
                    const status = getMilestoneStatus(milestone);
                    return (
                      <div key={milestone.days} className={`table-row-item milestone-step-row ${milestone.current ? "is-current" : ""}`}>
                        <div className="milestone-step-inner">
                          <div className="milestone-row-inline">
                            <div className={`sandbox-back-btn milestone-step-icon ${status.iconClass}`}><Icon className="h-4 w-4" /></div>
                            <div>
                              <span className="milestone-item-title">{milestone.title}</span>
                              <p className="milestone-item-desc">{milestone.desc} ({milestone.days} Days)</p>
                            </div>
                          </div>
                          <span className={`q-api-badge milestone-status-${status.statusKey}`}>{status.statusText}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          {activeTab === "badges" && (
            <div className="sysdesign-nodes-grid">
              {BADGES_DATA.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div key={badge.id} className={`practice-streak-card milestone-badge-card ${badge.unlocked ? "" : "is-locked"}`}>
                    <div>
                      <div className="milestone-badge-top">
                        <div className="sandbox-back-btn milestone-step-icon"><Icon className="h-5 w-5" /></div>
                        <span className="q-api-badge">{badge.tier}</span>
                      </div>
                      <span className="milestone-item-title">{badge.title}</span>
                      <p className="milestone-item-desc">{badge.description}</p>
                    </div>
                    <div className="milestone-badge-footer">
                      {badge.unlocked && <span className="milestone-badge-unlocked">Unlocked {badge.date}</span>}
                      {!badge.unlocked && <span className="milestone-badge-progress">{badge.progress}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="milestone-modal-footer">
          <div className="milestone-footer-best">
            <Flame className="h-4 w-4 text-orange-400" />
            <span>Best All-Time Streak: <strong className="milestone-strong-white">{bestStreak} Days</strong></span>
          </div>
          <button onClick={onClose} className="sandbox-back-btn">Close</button>
        </div>
      </div>
    </div>
  );
}
