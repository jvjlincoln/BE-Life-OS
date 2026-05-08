import { Bell, BellOff, Bot, CalendarDays, ChevronLeft, ChevronRight, Plus, Send, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import CyberCard from "../components/cyber/CyberCard.jsx";
import { addDays, createEvent, deleteEvent, formatDay, formatMonth, getEvents, parseScheduleMessage, startOfWeek, toDateKey } from "../data/scheduleStore.js";
import useScheduleData from "../hooks/useScheduleData.js";
import { disableReminders, enableReminders, getNotificationPermission, getReminderSettings, saveReminderSettings } from "../utils/reminders.js";

const START_HOUR = 5;
const hours = Array.from({ length: 20 }, (_, index) => index + START_HOUR);

function eventTop(time) {
  const [hour, minute] = time.split(":").map(Number);
  return (hour - START_HOUR) * 60 + minute;
}

function eventHeight(start, end) {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  return Math.max((endHour * 60 + endMinute) - (startHour * 60 + startMinute), 28);
}

function eventMinutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function eventsOverlap(a, b) {
  return eventMinutes(a.start_time) < eventMinutes(b.end_time) && eventMinutes(a.end_time) > eventMinutes(b.start_time);
}

function layoutDayEvents(events) {
  const sorted = [...events].sort((a, b) => eventMinutes(a.start_time) - eventMinutes(b.start_time));
  const visited = new Set();
  const laidOut = [];

  for (const event of sorted) {
    if (visited.has(event.id)) continue;
    const group = [event];
    visited.add(event.id);

    let changed = true;
    while (changed) {
      changed = false;
      for (const candidate of sorted) {
        if (visited.has(candidate.id)) continue;
        if (group.some((item) => eventsOverlap(item, candidate))) {
          group.push(candidate);
          visited.add(candidate.id);
          changed = true;
        }
      }
    }

    const lanes = [];
    const groupSorted = group.sort((a, b) => eventMinutes(a.start_time) - eventMinutes(b.start_time));
    for (const item of groupSorted) {
      let laneIndex = lanes.findIndex((laneEnd) => laneEnd <= eventMinutes(item.start_time));
      if (laneIndex === -1) {
        laneIndex = lanes.length;
        lanes.push(eventMinutes(item.end_time));
      } else {
        lanes[laneIndex] = eventMinutes(item.end_time);
      }
      item.__lane = laneIndex;
    }

    const laneCount = Math.max(1, lanes.length);
    for (const item of groupSorted) {
      const simultaneousCount = group.filter((other) => eventsOverlap(item, other)).length;
      laidOut.push({
        event: item,
        lane: item.__lane,
        laneCount,
        simultaneousCount
      });
    }
  }

  return laidOut;
}

function ScheduleEvent({ item, onDelete }) {
  const { event, lane, laneCount, simultaneousCount } = item;
  const gap = 3;
  const width = `calc((100% - ${(laneCount + 1) * gap}px) / ${laneCount})`;
  const left = `calc(${gap}px + ${lane} * ((100% - ${(laneCount + 1) * gap}px) / ${laneCount} + ${gap}px))`;

  return (
    <article
      className={`schedule-event ${event.category}`}
      style={{ top: eventTop(event.start_time), height: eventHeight(event.start_time, event.end_time), left, width, right: "auto" }}
      title={event.notes}
    >
      {simultaneousCount > 1 && <em>{simultaneousCount} at once</em>}
      <strong>{event.title}</strong>
      <span>{event.start_time} - {event.end_time}</span>
      <button type="button" onClick={(click) => { click.stopPropagation(); onDelete(event.id); }} aria-label={`Delete ${event.title}`}>
        <Trash2 size={12} />
      </button>
    </article>
  );
}

export default function Schedule() {
  const events = useScheduleData();
  const [anchor, setAnchor] = useState(new Date());
  const [chatInput, setChatInput] = useState("");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickTime, setQuickTime] = useState("09:00");
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Schedule layer online. Add body sessions or life tasks here; later this will sync directly with body goals." }
  ]);
  const [reminderSettings, setReminderSettings] = useState(() => getReminderSettings());
  const [permission, setPermission] = useState(() => getNotificationPermission());

  useEffect(() => {
    const sync = () => {
      setReminderSettings(getReminderSettings());
      setPermission(getNotificationPermission());
    };
    window.addEventListener("be:reminders", sync);
    return () => window.removeEventListener("be:reminders", sync);
  }, []);

  const days = useMemo(() => {
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [anchor]);

  function submitChat(event) {
    event.preventDefault();
    if (!chatInput.trim()) return;
    const parsed = parseScheduleMessage(chatInput, getEvents());
    setMessages((current) => [...current, { role: "user", text: chatInput }, { role: "assistant", text: parsed.message }]);
    setChatInput("");
  }

  function submitQuick(event) {
    event.preventDefault();
    if (!quickTitle.trim()) return;
    createEvent({
      title: quickTitle,
      date: toDateKey(anchor),
      start_time: quickTime,
      category: /\b(workout|gym|run|core|body|training|session)\b/i.test(quickTitle) ? "body" : "life"
    });
    setQuickTitle("");
  }

  async function toggleReminders() {
    if (reminderSettings.enabled) {
      disableReminders();
      setReminderSettings(getReminderSettings());
      return;
    }
    const nextPermission = await enableReminders();
    setPermission(nextPermission);
    setReminderSettings(getReminderSettings());
  }

  function updateReminderMinutes(value) {
    saveReminderSettings({ minutesBefore: Number(value) });
    setReminderSettings(getReminderSettings());
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Life scheduling layer</p>
          <h1>Schedule</h1>
        </div>
      </div>

      <div className="schedule-shell">
        <CyberCard title="Assistant" className="schedule-chat">
          <div className="reminder-panel">
            <div>
              <p className="mono-label">Computer reminders</p>
              <strong>{reminderSettings.enabled ? "Enabled" : permission === "denied" ? "Blocked" : "Disabled"}</strong>
              <small>{permission === "unsupported" ? "This browser does not support desktop notifications." : "Works while B.E is open in your browser."}</small>
            </div>
            <button className={reminderSettings.enabled ? "danger-button" : "primary-button"} type="button" onClick={toggleReminders}>
              {reminderSettings.enabled ? <BellOff size={15} /> : <Bell size={15} />}
              {reminderSettings.enabled ? "Turn Off" : "Enable"}
            </button>
            <label>
              Alert before event
              <select value={reminderSettings.minutesBefore} onChange={(event) => updateReminderMinutes(event.target.value)} disabled={!reminderSettings.enabled}>
                <option value="5">5 minutes</option>
                <option value="10">10 minutes</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
              </select>
            </label>
          </div>
          <div className="schedule-messages">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`schedule-message ${message.role}`}>
                <Bot size={15} />
                <p>{message.text}</p>
              </div>
            ))}
          </div>
          <form className="schedule-chat-form" onSubmit={submitChat}>
            <input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Schedule core workout tomorrow at 7am" />
            <button className="primary-button" type="submit"><Send size={15} />Send</button>
          </form>
        </CyberCard>

        <CyberCard
          title={formatMonth(anchor)}
          className="schedule-calendar"
          action={
            <div className="schedule-actions">
              <button type="button" onClick={() => setAnchor(addDays(anchor, -7))}><ChevronLeft size={16} /></button>
              <button type="button" onClick={() => setAnchor(new Date())}><CalendarDays size={16} />Today</button>
              <button type="button" onClick={() => setAnchor(addDays(anchor, 7))}><ChevronRight size={16} /></button>
            </div>
          }
        >
          <form className="quick-event" onSubmit={submitQuick}>
            <input value={quickTitle} onChange={(event) => setQuickTitle(event.target.value)} placeholder="Add life task or body session" />
            <input type="time" value={quickTime} onChange={(event) => setQuickTime(event.target.value)} />
            <button className="primary-button" type="submit"><Plus size={15} />Add</button>
          </form>

          <div className="week-grid">
            <div className="time-column">
              <div className="day-head" />
              {hours.map((hour) => <span key={hour} style={{ top: 42 + (hour - START_HOUR) * 60 }}>{hour}:00</span>)}
            </div>
            {days.map((day) => {
              const dateKey = toDateKey(day);
              const dayEvents = events.filter((event) => event.date === dateKey);
              const laidOutEvents = layoutDayEvents(dayEvents);
              return (
                <section className="day-column" key={dateKey}>
                  <header className="day-head">
                    <span>{formatDay(day)}</span>
                  </header>
                  <div className="day-lanes">
                    {hours.map((hour) => <button key={hour} type="button" aria-label={`${dateKey} ${hour}:00`} />)}
                    {laidOutEvents.map((item) => <ScheduleEvent key={item.event.id} item={item} onDelete={deleteEvent} />)}
                  </div>
                </section>
              );
            })}
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
