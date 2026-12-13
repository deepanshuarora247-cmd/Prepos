import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import "./CalendarModal.css";

const EVENT_TEMPLATES = [
  { title: "Mock Technical — Backend", withWho: "Priya S.", time: "10:30 AM", type: "Technical", typeColor: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20", avatarColor: "bg-indigo-500" },
  { title: "Resume Review Sync", withWho: "Alex M.", time: "2:00 PM", type: "Career", typeColor: "text-amber-300 bg-amber-500/10 border-amber-500/20", avatarColor: "bg-amber-500" },
  { title: "System Design Practice", withWho: "Karan R.", time: "4:15 PM", type: "System Design", typeColor: "text-purple-300 bg-purple-500/10 border-purple-500/20", avatarColor: "bg-purple-500" },
  { title: "Behavioral Mock Interview", withWho: "Sarah K.", time: "9:00 AM", type: "Behavioral", typeColor: "text-rose-300 bg-rose-500/10 border-rose-500/20", avatarColor: "bg-rose-500" },
  { title: "Code Review Session", withWho: "Mike P.", time: "3:00 PM", type: "Technical", typeColor: "text-indigo-300 bg-indigo-500/10 border-indigo-500/20", avatarColor: "bg-indigo-500" },
  { title: "Aptitude Test", withWho: "John D.", time: "11:00 AM", type: "Aptitude", typeColor: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20", avatarColor: "bg-cyan-500" },
  { title: "DSA Problem Solving", withWho: "Nina R.", time: "5:30 PM", type: "Practice", typeColor: "text-green-300 bg-green-500/10 border-green-500/20", avatarColor: "bg-green-500" },
];

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Pre-populate sample interview events across the next 120 days
function generateCalendarEvents() {
  const eventsByDate = {};
  const today = new Date();
  for (let dayOffset = 0; dayOffset < 120; dayOffset++) {
    if (Math.random() <= 0.7) continue;
    const eventDate = new Date(today);
    eventDate.setDate(eventDate.getDate() + dayOffset);
    const dateKey = eventDate.toISOString().split("T")[0];
    const eventCount = Math.random() > 0.8 ? 2 : 1;
    const dayEvents = [];
    for (let index = 0; index < eventCount; index++) {
      const randomTemplate = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)];
      dayEvents.push({ id: `${dateKey}-${index}`, ...randomTemplate });
    }
    eventsByDate[dateKey] = dayEvents;
  }
  return eventsByDate;
}

const CALENDAR_EVENTS = generateCalendarEvents();

function getInitials(fullName) {
  return fullName.split(" ").map((word) => word[0]).join("").slice(0, 2);
}

export default function CalendarModal({ isOpen, onClose, customEvents = {} }) {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split("T")[0]);

  if (!isOpen) return null;

  // Merge default mock events with any custom events passed from props
  const mergedEvents = { ...CALENDAR_EVENTS };
  for (const dateKey in customEvents) {
    const events = customEvents[dateKey];
    if (mergedEvents[dateKey]) mergedEvents[dateKey] = mergedEvents[dateKey].concat(events);
    else mergedEvents[dateKey] = events;
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Build calendar cells: leading empty slots + each day number of the month
  const calendarDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarDays.push(null);
  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) calendarDays.push(dayNumber);
  const shiftDate = (yearDelta, monthDelta) => setCurrentDate(new Date(year + yearDelta, month + monthDelta));
  const formatDateKey = (dayNumber) => `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
  const isToday = (dayNumber) => dayNumber === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const selectedDateEvents = selectedDate && mergedEvents[selectedDate] ? mergedEvents[selectedDate] : [];
  let selectedDateLabel = "Select a date";
  if (selectedDate) {
    selectedDateLabel = new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "short", day: "numeric" });
  }

  return (
    <div className="cal-modal-backdrop" onClick={onClose}>
      <div className="cal-modal-card" onClick={(event) => event.stopPropagation()}>
        <button onClick={onClose} className="cal-modal-close-btn"><X className="h-5 w-5" /></button>

        <div>
          <div className="cal-modal-header">
            <span className="popover-header-badge cal-badge-cyan cal-badge-fit">Full Schedule</span>
            <h2 className="cal-modal-title">Full Calendar</h2>
            <p className="cal-modal-subtitle">Select any date on the calendar to view its scheduled sessions</p>
          </div>

          <div className="cal-modal-grid-12">
            <div className="cal-main-col">
              <div className="cal-nav-bar">
                <button onClick={() => shiftDate(0, -1)} className="sandbox-back-btn cal-nav-btn"><ChevronLeft className="h-4 w-4" /></button>
                <div className="cal-nav-center">
                  <h3 className="cal-nav-month">{MONTH_NAMES[month]}</h3>
                  <div className="cal-nav-year-row">
                    <button onClick={() => shiftDate(-1, 0)} className="ide-reset-btn cal-year-btn">←</button>
                    <span className="cal-nav-year">{year}</span>
                    <button onClick={() => shiftDate(1, 0)} className="ide-reset-btn cal-year-btn">→</button>
                  </div>
                </div>
                <button onClick={() => shiftDate(0, 1)} className="sandbox-back-btn cal-nav-btn"><ChevronRight className="h-4 w-4" /></button>
              </div>

              <div className="cal-grid-7 cal-weekdays-row">
                {WEEKDAYS.map((weekday) => <div key={weekday} className="cal-weekday-label">{weekday}</div>)}
              </div>

              <div className="cal-grid-7">
                {calendarDays.map((dayNumber, index) => {
                  if (dayNumber === null) return <div key={index} className="cal-day-cell empty" />;
                  const dateKey = formatDateKey(dayNumber);
                  const hasEvents = Boolean(mergedEvents[dateKey]);
                  return (
                    <button key={index} onClick={() => setSelectedDate(dateKey)} className={`cal-day-cell ${hasEvents ? "has-events" : ""}`}>
                      <div className="cal-day-cell-number">{dayNumber}</div>
                      {hasEvents && <div className="cal-day-cell-dot" />}
                      {isToday(dayNumber) && <div className="cal-day-cell-today-marker" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="cal-sidebar-col">
              <div className="cal-sidebar-card">
                <div className="cal-sidebar-card-header">
                  <div>
                    <span className="popover-header-badge cal-badge-cyan cal-badge-flush">Scheduled Sessions</span>
                    <h3 className="cal-sidebar-date">{selectedDateLabel}</h3>
                  </div>
                  {selectedDateEvents.length > 0 && <span className="q-api-badge cal-badge-cyan">{selectedDateEvents.length} Event(s)</span>}
                </div>

                {selectedDateEvents.length > 0 ? (
                  <div className="cal-events-list">
                    {selectedDateEvents.map((event) => (
                      <div key={event.id} className="practice-streak-card cal-event-card">
                        <div className="cal-event-card-top">
                          <div className="cal-event-person">
                            <div className="sandbox-back-btn cal-event-avatar">{getInitials(event.withWho)}</div>
                            <span className="cal-event-person-name">{event.withWho}</span>
                          </div>
                          <span className="q-api-badge cal-event-type-badge">{event.type}</span>
                        </div>
                        <p className="cal-event-title">{event.title}</p>
                        <p className="cal-event-time">🕒 {event.time}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="popover-body cal-empty-state"><p>No events scheduled for this day.</p></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
