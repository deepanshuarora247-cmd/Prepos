import React, { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import "./addagendamodel.css";

const EVENT_TYPES = [
  { label: "Technical", color: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20", avatarColor: "bg-indigo-500" },
  { label: "Career", color: "text-amber-300 bg-amber-500/10 border-amber-500/20", avatarColor: "bg-amber-500" },
  { label: "System Design", color: "text-purple-300 bg-purple-500/10 border-purple-500/20", avatarColor: "bg-purple-500" },
  { label: "Behavioral", color: "text-rose-300 bg-rose-500/10 border-rose-500/20", avatarColor: "bg-rose-500" },
  { label: "Practice", color: "text-green-300 bg-green-500/10 border-green-500/20", avatarColor: "bg-green-500" },
  { label: "Aptitude", color: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20", avatarColor: "bg-cyan-500" },
];

const FIELDS = [
  { name: "title", label: "Event Title", type: "text", placeholder: "e.g., Mock Interview" },
  { name: "withWho", label: "With", type: "text", placeholder: "e.g., John Doe" },
  { name: "date", label: "Date", type: "date" },
  { name: "time", label: "Time", type: "text", placeholder: "e.g., 2:00 PM" },
];

const INITIAL_FORM = { title: "", withWho: "", date: "", time: "", type: "Select" };

export default function AddAgendaModal({ isOpen, onClose, onAddEvent }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
    setError("");
  };

  const handleTypeSelect = (selectedLabel) => {
    setFormData({ ...formData, type: selectedLabel });
    setIsTypeDropdownOpen(false);
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const hasEmptyField = !formData.title.trim() || !formData.withWho.trim() || !formData.date || !formData.time.trim();
    if (hasEmptyField || !formData.type || formData.type === "Select") {
      setError("Please fill in all fields and select an event type");
      return;
    }

    // Match the badge and avatar colors for the chosen event type
    const selectedType = EVENT_TYPES.find((eventType) => eventType.label === formData.type) || {
      color: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20",
      avatarColor: "bg-indigo-500",
    };

    onAddEvent({ id: `event-${Date.now()}`, ...formData, typeColor: selectedType.color, avatarColor: selectedType.avatarColor });
    setFormData(INITIAL_FORM);
  };

  // Do not render anything when the modal is closed
  if (!isOpen) return null;

  return (
    <div className="agenda-modal-backdrop" onClick={onClose}>
      {/* Stop clicks inside the card from bubbling up to the backdrop and closing the modal */}
      <div className="agenda-modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-44 w-80 rounded-full bg-indigo-600/25 blur-[90px]" />

        <div className="agenda-modal-header">
          <h2>Add New Event</h2>
          <button type="button" onClick={onClose} className="agenda-modal-close-btn">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="agenda-modal-form">
          {FIELDS.map(({ name, label, type, placeholder }) => (
            <div key={name} className="agenda-modal-field">
              <label className="resume-field-lbl">{label}</label>
              <input
                type={type}
                name={name}
                value={formData[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className="resume-input-text agenda-modal-input"
              />
            </div>
          ))}

          <div className="agenda-modal-field">
            <label className="resume-field-lbl">Event Type</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                className="resume-input-text agenda-modal-select-btn"
              >
                <span className={formData.type === "Select" ? "agenda-modal-select-placeholder" : "agenda-modal-select-value"}>{formData.type}</span>
                <ChevronDown className="h-4 w-4 text-neutral-400" />
              </button>

              {isTypeDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 rounded-xl border border-indigo-500/30 bg-[#0f1419]/95 backdrop-blur-xl shadow-[0_15px_35px_-5px_rgba(0,0,0,0.8)] z-20 max-h-48 overflow-y-auto">
                  <button type="button" onClick={() => handleTypeSelect("Select")} className="w-full text-left px-4 py-2.5 text-sm text-neutral-400 hover:bg-white/10 hover:text-slate-100 transition-colors first:rounded-t-xl border-b border-white/5">
                    Select
                  </button>
                  {EVENT_TYPES.map((eventType) => (
                    <button key={eventType.label} type="button" onClick={() => handleTypeSelect(eventType.label)} className="w-full text-left px-4 py-2.5 text-sm text-slate-100 hover:bg-indigo-600/20 hover:text-indigo-200 transition-colors last:rounded-b-xl border-b border-white/5 last:border-b-0">
                      {eventType.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {error && <div className="popover-body agenda-modal-error">{error}</div>}

          <div className="agenda-modal-actions">
            <button type="button" onClick={onClose} className="sandbox-back-btn agenda-modal-cancel-btn">Cancel</button>
            <button type="submit" className="sysdesign-audit-btn agenda-modal-submit-btn">Add Event</button>
          </div>
        </form>
      </div>
    </div>
  );
}
