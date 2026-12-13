import React, { useState, useEffect } from "react";
import { User, X, Briefcase, Building2, Github, Linkedin, Plus, Save, Palette } from "lucide-react";
import "./ProfileModal.css";

export const AVATAR_GRADIENTS = [
  { id: "sunset", label: "Cyber Sunset", value: "linear-gradient(135deg, #fb923c, #ec4899)" },
  { id: "neon-cyan", label: "Neon Cyan", value: "linear-gradient(135deg, #06b6d4, #3b82f6)" },
  { id: "emerald", label: "Matrix Emerald", value: "linear-gradient(135deg, #10b981, #06b6d4)" },
  { id: "violet", label: "Deep Violet", value: "linear-gradient(135deg, #8b5cf6, #ec4899)" },
  { id: "solar", label: "Solar Flare", value: "linear-gradient(135deg, #eab308, #ef4444)" },
  { id: "cosmic", label: "Cosmic Indigo", value: "linear-gradient(135deg, #6366f1, #a855f7)" }
];

export const DEFAULT_PROFILE = {
  name: "Deepanshu Arora",
  headline: "Senior Full-Stack Engineer",
  targetCompany: "Meta",
  targetLevel: "L5 - Senior Software Engineer",
  bio: "Preparing for Tier-1 engineering interview loops. Focusing on distributed systems scalability, graph traversal patterns, and behavioral STAR stories.",
  github: "github.com/deepanshu-dev",
  linkedin: "linkedin.com/in/deepanshu-arora",
  avatarGradient: "linear-gradient(135deg, #fb923c, #ec4899)",
  skills: ["React 18", "TypeScript", "Node.js", "System Design", "Dynamic Programming", "Python"],
  streakDays: 14,
  solvedCount: 142,
  rank: 42,
  readinessScore: 84
};

const TABS = [
  { id: "general", label: "Details & Bio" },
  { id: "goals", label: "Target Goals" },
  { id: "skills", label: "Skills & Style" },
  { id: "badges", label: "Achievements" }
];

const COMPANIES = [
  { value: "Meta", label: "Meta (Facebook)" },
  { value: "Google", label: "Google" },
  { value: "OpenAI", label: "OpenAI" },
  { value: "Amazon", label: "Amazon AWS" },
  { value: "Microsoft", label: "Microsoft" },
  { value: "Apple", label: "Apple" },
  { value: "Netflix", label: "Netflix" }
];

const LEVELS = [
  "L3 - Junior Software Engineer",
  "L4 - Software Engineer II",
  "L5 - Senior Software Engineer",
  "L6 - Staff Engineer",
  "Principal / Architect"
];

const PROFILE_BADGES = [
  { icon: "🔥", name: "14-Day Streak", description: "Consistent practice" },
  { icon: "🧠", name: "DP Master", description: "Solved 30+ DP problems" },
  { icon: "🌐", name: "Architect L5", description: "9 System designs audited" },
  { icon: "🎤", name: "STAR Storyteller", description: "22 Behavioral mocks" },
  { icon: "📄", name: "ATS 90+ Score", description: "Top resume optimization" },
  { icon: "⚡", name: "Quick Solver", description: "Median runtime < 15m" }
];

// Build up to 2 uppercase initials from the user's display name
function getInitials(name) {
  const words = (name || "User").split(" ");
  let initials = "";
  for (const word of words) {
    if (word) initials += word[0];
  }
  return initials.slice(0, 2).toUpperCase();
}

export default function ProfileModal({ isOpen, onClose, profile, onUpdateProfile, onNavigate }) {
  const [formData, setFormData] = useState(DEFAULT_PROFILE);
  const [activeTab, setActiveTab] = useState("general");
  const [newSkill, setNewSkill] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  // Sync form state whenever the modal opens or profile prop changes
  useEffect(() => {
    if (profile) setFormData({ ...DEFAULT_PROFILE, ...profile });
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleChange = (field, value) => setFormData({ ...formData, [field]: value });

  const handleAddSkill = (event) => {
    event.preventDefault();
    const trimmedSkill = newSkill.trim();
    if (!trimmedSkill || formData.skills.includes(trimmedSkill)) return;
    handleChange("skills", [...formData.skills, trimmedSkill]);
    setNewSkill("");
  };

  const handleRemoveSkill = (skillToRemove) => {
    handleChange("skills", formData.skills.filter((skill) => skill !== skillToRemove));
  };

  // Save profile and show brief confirmation before closing
  const handleSave = () => {
    onUpdateProfile(formData);
    setToastMessage("Profile updated successfully!");
    setTimeout(() => {
      setToastMessage("");
      onClose();
    }, 800);
  };

  const initials = getInitials(formData.name);

  const stats = [
    { value: `${formData.streakDays} Days`, label: "Active Streak", toneClass: "tone-text-amber" },
    { value: formData.solvedCount, label: "DSA Solved", toneClass: "tone-text-cyan" },
    { value: `#${formData.rank}`, label: "Global Rank", toneClass: "tone-text-indigo" },
    { value: `${formData.readinessScore}%`, label: "Interview Ready", toneClass: "tone-text-emerald" }
  ];

  const renderInputField = (field, label, placeholder, icon = null) => (
    <div key={field} className="profile-field">
      <label>{icon}{label}</label>
      <input
        type="text"
        value={formData[field]}
        onChange={(event) => handleChange(field, event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className="profile-modal-backdrop" onClick={onClose}>
      <div className="profile-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-cyan-600/15 blur-[100px]" />

        <div className="profile-modal-header">
          <div className="profile-row profile-row-lg">
            <div className="q-solve-btn profile-header-icon"><User className="h-5 w-5" /></div>
            <div>
              <div className="profile-row">
                <h2 className="profile-modal-title">Candidate Profile</h2>
                <span className="popover-header-badge profile-badge-cyan">PrepOS Verified</span>
              </div>
              <p className="profile-modal-subtitle">
                Manage your candidate persona, target roles, and interview readiness
              </p>
            </div>
          </div>
          <button onClick={onClose} className="profile-modal-close-btn" title="Close"><X className="h-4 w-4" /></button>
        </div>

        <div className="profile-hero-card">
          <div className="profile-hero-glow" />
          <div className="profile-avatar-large" style={{ background: formData.avatarGradient || DEFAULT_PROFILE.avatarGradient }}>
            {initials}
            <span className="profile-avatar-badge" title="Status: Online & Ready" />
          </div>
          <div className="profile-hero-meta">
            <h3 className="profile-hero-name">
              {formData.name || "Anonymous Engineer"}
              <span className="popover-header-badge profile-candidate-badge">
                {formData.targetCompany || "Meta"} Candidate
              </span>
            </h3>
            <p className="profile-hero-headline">{formData.headline || "Software Engineer"}</p>
            <div className="profile-hero-tags">
              <span className="profile-tag highlight">🎯 {formData.targetLevel || "L5 Senior"}</span>
              <span className="profile-tag">🔥 {formData.streakDays || 14}d Streak</span>
              <span className="profile-tag">⚡ Readiness {formData.readinessScore || 84}%</span>
            </div>
          </div>
        </div>

        <div className="categories-nav profile-tabs-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`category-tab profile-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="category-indicator" />}
            </button>
          ))}
        </div>

        <div className="profile-scroll-body">
          {activeTab === "general" && (
            <div className="profile-col">
              <div className="profile-form-grid">
                {renderInputField("name", "Full Display Name", "e.g. Rakshit Sharma")}
                {renderInputField("headline", "Professional Headline", "e.g. Senior Frontend / Full-Stack Engineer")}
              </div>
              <div className="profile-field">
                <label>Candidate Bio & Prep Summary</label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(event) => handleChange("bio", event.target.value)}
                  placeholder="Share a short bio summarizing your key strengths and focus areas..."
                />
              </div>
              <div className="profile-form-grid">
                {renderInputField("github", "GitHub Profile", "github.com/username", <Github className="h-3 w-3 text-cyan-400" />)}
                {renderInputField("linkedin", "LinkedIn Profile", "linkedin.com/in/username", <Linkedin className="h-3 w-3 text-indigo-400" />)}
              </div>
            </div>
          )}

          {activeTab === "goals" && (
            <div className="profile-col profile-col-lg">
              <div className="profile-form-grid">
                <div className="profile-field">
                  <label><Building2 className="h-3 w-3 text-indigo-400" /> Target Company</label>
                  <select value={formData.targetCompany} onChange={(event) => handleChange("targetCompany", event.target.value)}>
                    {COMPANIES.map((company) => <option key={company.value} value={company.value}>{company.label}</option>)}
                  </select>
                </div>
                <div className="profile-field">
                  <label><Briefcase className="h-3 w-3 text-cyan-400" /> Target Level / Seniority</label>
                  <select value={formData.targetLevel} onChange={(event) => handleChange("targetLevel", event.target.value)}>
                    {LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <span className="profile-section-label">Current Performance Metrics</span>
                <div className="profile-stats-grid">
                  {stats.map((stat) => (
                    <div key={stat.label} className="profile-stat-box">
                      <span className={`profile-stat-box-val ${stat.toneClass}`}>{stat.value}</span>
                      <span className="profile-stat-box-lbl">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "skills" && (
            <div className="profile-col profile-col-lg">
              <div className="profile-field">
                <label><Palette className="h-3 w-3 text-purple-400" /> Avatar Hologram Gradient</label>
                <div className="avatar-theme-picker">
                  {AVATAR_GRADIENTS.map((gradient) => (
                    <button
                      key={gradient.id}
                      type="button"
                      onClick={() => handleChange("avatarGradient", gradient.value)}
                      className={`avatar-theme-option avatar-theme-${gradient.id} ${formData.avatarGradient === gradient.value ? "selected" : ""}`}
                      title={gradient.label}
                    />
                  ))}
                </div>
              </div>
              <div className="profile-field">
                <label>Focus Skills & Competencies</label>
                <form onSubmit={handleAddSkill} className="profile-skill-form">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(event) => setNewSkill(event.target.value)}
                    placeholder="Add a new skill (e.g. Distributed Caching, Redis, Graphs)..."
                  />
                  <button type="submit" className="sandbox-back-btn profile-skill-add-btn"><Plus className="h-3.5 w-3.5" /> Add</button>
                </form>
                <div className="profile-skills-wrap">
                  {formData.skills.map((skill) => (
                    <span key={skill} className="profile-skill-chip">
                      {skill}
                      <button type="button" onClick={() => handleRemoveSkill(skill)} title="Remove skill"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "badges" && (
            <div>
              <span className="profile-section-label">Unlocked Prep Badges & Trophies</span>
              <div className="profile-badges-grid">
                {PROFILE_BADGES.map((badge) => (
                  <div key={badge.name} className="profile-badge-item">
                    <span className="profile-badge-icon">{badge.icon}</span>
                    <span className="profile-badge-name">{badge.name}</span>
                    <span className="profile-badge-desc">{badge.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="profile-modal-footer">
          <div>
            {toastMessage ? (
              <span className="profile-toast-msg">✓ {toastMessage}</span>
            ) : (
              <span className="ide-example-label">Candidate identity syncs locally</span>
            )}
          </div>
          <div className="profile-footer-actions">
            <button onClick={onClose} className="sandbox-back-btn">Cancel</button>
            <button onClick={handleSave} className="sysdesign-audit-btn profile-save-btn">
              <Save className="h-4 w-4" /> Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
