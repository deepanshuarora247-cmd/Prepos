import React, { useState } from "react";
import { Settings, X, ShieldCheck, Download, Trash2, Terminal, Palette } from "lucide-react";
import "./SettingsModal.css";

const STORAGE_KEY = "prepos_user_settings_v1";
const DEFAULT_SETTINGS = {
  defaultLanguage: "javascript",
  editorFontSize: "13px",
  keybinding: "standard",
  tabSize: "2",
  lineNumbers: true,
  autoCloseBrackets: true,
  targetCompany: "Meta",
  targetLevel: "L5 - Senior Software Engineer",
  dailyQuestionTarget: 5,
  streakMilestoneTarget: 30,
  soundEffects: true,
  dailyReminderNotification: true,
  aiTutorSuggestions: true,
  theme: "dark-cyberpunk"
};

const TABS = [
  { id: "editor", label: "IDE & Editor" },
  { id: "goals", label: "Prep Targets" },
  { id: "notifications", label: "Audio & Alerts" },
  { id: "data", label: "Data & Storage" }
];

const SELECT_CLASS = "bg-slate-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer";
const CHECKBOX_CLASS = "h-4 w-4 rounded border-white/20 bg-slate-900 text-indigo-500 focus:ring-indigo-500 cursor-pointer";

const EDITOR_PRIMARY_SELECTS = [
  { key: "defaultLanguage", label: "Solution Language", icon: <Terminal className="h-3.5 w-3.5 text-cyan-400" />, options: [{ value: "javascript", label: "JavaScript (ES6+)" }, { value: "python", label: "Python 3.11" }, { value: "cpp", label: "C++ (GCC 13)" }, { value: "java", label: "Java 21" }] },
  { key: "editorFontSize", label: "Editor Font Size", icon: <Palette className="h-3.5 w-3.5 text-indigo-400" />, options: [{ value: "12px", label: "12px (Compact)" }, { value: "13px", label: "13px (Default)" }, { value: "14px", label: "14px (Medium)" }, { value: "16px", label: "16px (Large)" }] }
];

const EDITOR_SECONDARY_SELECTS = [
  { key: "keybinding", label: "Keybinding Emulation", options: [{ value: "standard", label: "Standard (VSCode)" }, { value: "vim", label: "Vim Mode" }, { value: "emacs", label: "Emacs" }] },
  { key: "tabSize", label: "Indentation Tab Size", options: [{ value: "2", label: "2 Spaces" }, { value: "4", label: "4 Spaces" }] }
];

const GOAL_SELECTS = [
  { key: "targetCompany", label: "Target Tech Company", options: [{ value: "Meta", label: "Meta (Facebook)" }, { value: "Google", label: "Google" }, { value: "OpenAI", label: "OpenAI" }, { value: "Amazon", label: "Amazon" }] },
  { key: "targetLevel", label: "Target Level / Seniority", options: [{ value: "L4 - Software Engineer II", label: "L4 - Software Engineer II" }, { value: "L5 - Senior Software Engineer", label: "L5 - Senior Software Engineer" }, { value: "L6 - Staff Engineer", label: "L6 - Staff Engineer" }] }
];

const GOAL_GROUPS = [
  { key: "dailyQuestionTarget", label: "Daily Problem Target", values: [3, 5, 8], suffix: "Problems", activeClass: "active-cyan" },
  { key: "streakMilestoneTarget", label: "Streak Milestone Target", values: [30, 60, 100], suffix: "Days Goal", activeClass: "active-amber" }
];

const NOTIFICATION_TOGGLES = [
  { key: "soundEffects", title: "Test Case Sound Effects", desc: "Play audio chime on test case pass" },
  { key: "dailyReminderNotification", title: "Daily Prep Reminders", desc: "Send in-app reminder alerts for daily streak" }
];

// Load saved settings from localStorage, or fall back to defaults
function loadSavedSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function SettingsModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("editor");
  const [toastMessage, setToastMessage] = useState("");
  const [settings, setSettings] = useState(loadSavedSettings());

  const showToast = (message, durationMs = 2000, onAfter) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage("");
      if (onAfter) onAfter();
    }, durationMs);
  };

  // Save to localStorage and notify other components listening for changes
  const updateSetting = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    try { window.dispatchEvent(new Event("storage")); } catch {}
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    showToast("Settings saved successfully!", 900, onClose);
  };

  const handleResetProgress = () => {
    if (window.confirm("Are you sure you want to reset your local course progress and custom schedule events?")) {
      localStorage.removeItem("prepos_course_progress_v1");
      showToast("Progress cache cleared!");
    }
  };

  // Create a temporary download link to save settings as a JSON file
  const handleExportData = () => {
    const payload = { settings, exportedAt: new Date().toISOString(), platform: "PrepOS Interview Dashboard" };
    const downloadLink = document.createElement("a");
    downloadLink.setAttribute("href", "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2)));
    downloadLink.setAttribute("download", `prepos_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    showToast("Data backup downloaded!");
  };

  if (!isOpen) return null;

  const renderSelectField = (field) => (
    <div key={field.key} className="settings-select-field">
      <label className={`resume-field-lbl ${field.icon ? "settings-field-lbl-icon" : ""}`}>
        {field.icon} {field.label}
      </label>
      <select value={settings[field.key]} onChange={(event) => updateSetting(field.key, event.target.value)} className={SELECT_CLASS}>
        {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );

  const renderToggleRow = (item, hasBorderTop = false) => (
    <div key={item.key} className={`settings-toggle-row ${hasBorderTop ? "with-border" : ""}`}>
      <div>
        <span className="settings-item-title">{item.title}</span>
        <p className="settings-item-desc">{item.desc}</p>
      </div>
      <input
        type="checkbox"
        checked={settings[item.key]}
        onChange={(event) => updateSetting(item.key, event.target.checked)}
        className={CHECKBOX_CLASS}
      />
    </div>
  );

  return (
    <div className="settings-modal-backdrop" onClick={onClose}>
      <div className="settings-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-cyan-600/15 blur-[100px]" />

        <div className="settings-modal-header">
          <div className="settings-header-left">
            <div className="q-solve-btn settings-header-icon"><Settings className="h-5 w-5" /></div>
            <div>
              <div className="settings-title-row">
                <h2 className="settings-modal-title">Preferences & Settings</h2>
                <span className="popover-header-badge settings-version-badge">PrepOS v1.0</span>
              </div>
              <p className="settings-modal-subtitle">Customize your IDE, daily targets, and preferences</p>
            </div>
          </div>
          <button onClick={onClose} className="settings-modal-close-btn"><X className="h-4 w-4" /></button>
        </div>

        <div className="categories-nav settings-tabs-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`category-tab settings-tab-btn ${activeTab === tab.id ? "active" : ""}`}
            >
              {tab.label}
              {activeTab === tab.id && <div className="category-indicator" />}
            </button>
          ))}
        </div>

        <div className="settings-scroll-body">
          {activeTab === "editor" && (
            <div className="settings-tab-stack">
              <div className="sysdesign-nodes-grid settings-grid">{EDITOR_PRIMARY_SELECTS.map((field) => renderSelectField(field))}</div>
              <div className="sysdesign-nodes-grid settings-grid">{EDITOR_SECONDARY_SELECTS.map((field) => renderSelectField(field))}</div>
              <div className="practice-streak-card settings-card">
                {renderToggleRow({ key: "autoCloseBrackets", title: "Auto-Close Brackets & Quotes", desc: "Automatically pair brackets and quotes" })}
              </div>
              <div className="practice-streak-card settings-card">
                <span className="behavioral-rewrite-header settings-preview-header">Live Editor Preview ({settings.editorFontSize})</span>
                <pre className="settings-editor-preview" style={{ fontSize: settings.editorFontSize || "13px" }}>
                  {`// Live syntax size test\nfunction solveProblem(nums, target) {\n  const map = new Map();\n  return map.get(target);\n}`}
                </pre>
              </div>
            </div>
          )}

          {activeTab === "goals" && (
            <div className="settings-tab-stack">
              <div className="sysdesign-nodes-grid settings-grid">{GOAL_SELECTS.map((field) => renderSelectField(field))}</div>
              <div className="practice-streak-card settings-card settings-card-stack">
                {GOAL_GROUPS.map((group) => (
                  <div key={group.key}>
                    <span className="settings-item-title">{group.label}</span>
                    <div className="settings-goal-options">
                      {group.values.map((value) => (
                        <button
                          key={value}
                          onClick={() => updateSetting(group.key, value)}
                          className={`sandbox-back-btn settings-goal-btn ${settings[group.key] === value ? group.activeClass : ""}`}
                        >
                          {value} {group.suffix}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="practice-streak-card settings-card-lg settings-card-stack">
              {NOTIFICATION_TOGGLES.map((item, index) => renderToggleRow(item, index > 0))}
            </div>
          )}

          {activeTab === "data" && (
            <div className="settings-tab-stack">
              <div className="practice-streak-card settings-card">
                <div className="settings-security-row">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <div>
                    <span className="settings-item-title">Local Storage & Security</span>
                    <p className="settings-item-desc">All user settings are compiled offline inside localStorage.</p>
                  </div>
                </div>
              </div>
              <div className="sysdesign-nodes-grid settings-grid">
                <button onClick={handleExportData} className="sandbox-back-btn settings-data-btn"><Download className="h-4 w-4 text-cyan-400" /> Export Backup (JSON)</button>
                <button onClick={handleResetProgress} className="ide-reset-btn settings-data-btn"><Trash2 className="h-4 w-4 text-rose-400" /> Reset Local Progress</button>
              </div>
            </div>
          )}
        </div>

        <div className="settings-modal-footer">
          <div>
            {toastMessage ? (
              <span className="settings-toast-msg">{toastMessage}</span>
            ) : (
              <span className="ide-example-label">Auto-saves on modify</span>
            )}
          </div>
          <div className="settings-footer-actions">
            <button onClick={onClose} className="sandbox-back-btn">Cancel</button>
            <button onClick={handleSave} className="sysdesign-audit-btn">Save & Apply</button>
          </div>
        </div>
      </div>
    </div>
  );
}
