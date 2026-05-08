const EVENTS_KEY = "be.lifeEvents.v1";
const RECURRING_VERSION = "be.lifeEvents.recurringVersion.v1";
const CURRENT_RECURRING_VERSION = "2026-05-06-body-work-routines";

function pad(value) {
  return String(value).padStart(2, "0");
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeek(date) {
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(date, diff);
}

export function formatDay(date) {
  return date.toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
}

export function formatMonth(date) {
  return date.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export function addMinutes(time, minutes) {
  const [hour, minute] = time.split(":").map(Number);
  const total = hour * 60 + minute + minutes;
  return `${pad(Math.floor((total % 1440) / 60))}:${pad(total % 60)}`;
}

function timeToMinutes(time) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function seedEvents() {
  const today = new Date();
  return [
    {
      id: "evt-body-core",
      title: "Core Definition Session",
      date: toDateKey(today),
      start_time: "07:00",
      end_time: "07:45",
      notes: "Body goal: Core Definition Phase",
      category: "body",
      source: "seed",
      created_date: new Date().toISOString()
    },
    {
      id: "evt-planning",
      title: "Life OS Planning",
      date: toDateKey(today),
      start_time: "18:30",
      end_time: "19:00",
      notes: "Review body goals and tomorrow schedule.",
      category: "life",
      source: "seed",
      created_date: new Date().toISOString()
    },
    {
      id: "evt-cardio",
      title: "Zone 2 Run",
      date: toDateKey(addDays(today, 2)),
      start_time: "06:30",
      end_time: "07:20",
      notes: "Body goal: Cardio Engine Build",
      category: "body",
      source: "seed",
      created_date: new Date().toISOString()
    },
    ...buildRecurringEvents(today)
  ];
}

function loadEvents() {
  const raw = localStorage.getItem(EVENTS_KEY);
  if (!raw) {
    const seeded = seedEvents();
    localStorage.setItem(EVENTS_KEY, JSON.stringify(seeded));
    localStorage.setItem(RECURRING_VERSION, CURRENT_RECURRING_VERSION);
    return seeded;
  }
  try {
    return ensureRecurringEvents(JSON.parse(raw));
  } catch {
    return [];
  }
}

function saveEvents(events) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(sortEvents(events)));
  window.dispatchEvent(new Event("be:schedule"));
}

function sortEvents(events) {
  return [...events].sort((a, b) => `${a.date} ${a.start_time}`.localeCompare(`${b.date} ${b.start_time}`));
}

function buildRecurringEvents(startDate = new Date()) {
  const events = [];
  const start = new Date(startDate);
  const daysToGenerate = 56;

  const daily = [
    {
      slug: "body-am",
      title: "AM Body Routine: Glute Cupping + Breast Pumping",
      start_time: "07:00",
      end_time: "07:30",
      category: "body",
      notes: "Suction cupping glutes twice daily and breast pumping morning/night. Fat-storage enhancement claim is unverified here; no growth projection set. Calorie surplus: to be decided."
    },
    {
      slug: "meditation",
      title: "Meditation",
      start_time: "07:35",
      end_time: "07:50",
      category: "mind",
      notes: "Daily nervous-system and focus practice."
    },
    {
      slug: "body-pm",
      title: "PM Body Routine: Glute Cupping + Breast Pumping",
      start_time: "23:00",
      end_time: "23:30",
      category: "body",
      notes: "Second daily glute cupping session and nighttime breast pumping. Track tolerance, skin response, comfort, and consistency."
    }
  ];

  for (let offset = 0; offset < daysToGenerate; offset += 1) {
    const date = addDays(start, offset);
    const dateKey = toDateKey(date);
    for (const item of daily) {
      events.push(recurringEvent(item.slug, dateKey, item));
    }
    if (offset % 3 === 0) {
      events.push(recurringEvent("lions-mane", dateKey, {
        title: "Lion's Mane",
        start_time: "08:00",
        end_time: "08:05",
        category: "mind",
        notes: "Every three days for brain health. Log dose/brand separately if you want precision later."
      }));
    }
  }

  const workRules = [
    { slug: "jaylon-mon", weekday: 1, title: "Jaylon Work Coverage", start_time: "10:00", end_time: "12:00", notes: "Monday/general: Jaylon 10 AM-12 PM." },
    { slug: "you-mon", weekday: 1, title: "Your Work Shift", start_time: "12:00", end_time: "14:00", notes: "Monday/general: You 12 PM-2 PM." },
    { slug: "jaylon-tue-unavailable", weekday: 2, title: "Jaylon Unavailable", start_time: "14:00", end_time: "16:00", notes: "Tuesday: Jaylon cannot do 2 PM-4 PM.", category: "availability" },
    { slug: "jaylon-tue", weekday: 2, title: "Jaylon Available Coverage", start_time: "16:00", end_time: "18:00", notes: "Tuesday: Jaylon can do 4 PM-6 PM." },
    { slug: "you-wed", weekday: 3, title: "Your Work Shift", start_time: "14:00", end_time: "16:00", notes: "Wednesday: You 2 PM-4 PM." },
    { slug: "jaylon-wed", weekday: 3, title: "Jaylon Work Coverage", start_time: "17:00", end_time: "18:00", notes: "Wednesday: Jaylon 5 PM-6 PM." },
    { slug: "jaylon-thu", weekday: 4, title: "Jaylon Work Coverage", start_time: "14:00", end_time: "18:00", notes: "Thursday: Jaylon 2 PM-6 PM." },
    { slug: "jaylon-fri", weekday: 5, title: "Jaylon Work Coverage", start_time: "11:00", end_time: "14:00", notes: "Friday: Jaylon 11 AM-2 PM." }
  ];

  for (let offset = 0; offset < daysToGenerate; offset += 1) {
    const date = addDays(start, offset);
    const dateKey = toDateKey(date);
    for (const rule of workRules) {
      if (date.getDay() === rule.weekday) {
        events.push(recurringEvent(rule.slug, dateKey, {
          ...rule,
          category: rule.category || "work"
        }));
      }
    }
  }

  return events;
}

function recurringEvent(slug, date, data) {
  return {
    id: `rec-${slug}-${date}`,
    recurrence_id: slug,
    title: data.title,
    date,
    start_time: data.start_time,
    end_time: data.end_time,
    duration: timeToMinutes(data.end_time) - timeToMinutes(data.start_time),
    notes: data.notes || "",
    category: data.category || "life",
    source: "recurring",
    created_date: new Date().toISOString()
  };
}

function ensureRecurringEvents(events) {
  if (localStorage.getItem(RECURRING_VERSION) === CURRENT_RECURRING_VERSION) return events;
  const existingIds = new Set(events.map((event) => event.id));
  const recurring = buildRecurringEvents(new Date()).filter((event) => !existingIds.has(event.id));
  const next = sortEvents([...events, ...recurring]);
  localStorage.setItem(EVENTS_KEY, JSON.stringify(next));
  localStorage.setItem(RECURRING_VERSION, CURRENT_RECURRING_VERSION);
  return next;
}

function normalizeEvent(data) {
  const start = data.start_time || "09:00";
  const end = data.end_time || addMinutes(start, Number(data.duration || 60));
  return {
    title: data.title?.trim() || "Event",
    date: data.date || toDateKey(new Date()),
    start_time: start,
    end_time: end,
    duration: Math.max(timeToMinutes(end) - timeToMinutes(start), 15),
    notes: data.notes || "",
    category: data.category || "life",
    source: data.source || "manual",
    linked_goal_id: data.linked_goal_id || ""
  };
}

export function getEvents() {
  return sortEvents(loadEvents());
}

export function createEvent(data) {
  const event = {
    ...normalizeEvent(data),
    id: crypto.randomUUID(),
    created_date: new Date().toISOString()
  };
  saveEvents([...getEvents(), event]);
  return event;
}

export function updateEvent(id, data) {
  const events = getEvents();
  const next = events.map((event) => event.id === id ? { ...event, ...normalizeEvent({ ...event, ...data }), id, updated_date: new Date().toISOString() } : event);
  saveEvents(next);
}

export function deleteEvent(id) {
  saveEvents(getEvents().filter((event) => event.id !== id));
}

export function parseScheduleMessage(message, events = []) {
  const text = message.toLowerCase();
  if (/\b(what|show|list|agenda|schedule)\b/.test(text) && !/\b(add|create|book|schedule)\b.*\b(at|\d)/.test(text)) {
    const todayEvents = events.filter((event) => event.date === toDateKey(new Date()));
    return {
      intent: "query",
      message: todayEvents.length
        ? `Today: ${todayEvents.map((event) => `${event.title} at ${event.start_time}`).join("; ")}.`
        : "Nothing is scheduled for today yet."
    };
  }

  const timeMatch = message.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  if (!timeMatch) {
    return { intent: "unclear", message: "Give me a title and a time, like: schedule core workout tomorrow at 7am." };
  }

  let hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2] || 0);
  const meridiem = timeMatch[3]?.toLowerCase();
  if (meridiem === "pm" && hour < 12) hour += 12;
  if (meridiem === "am" && hour === 12) hour = 0;
  if (!meridiem && hour > 0 && hour < 7) hour += 12;

  const date = text.includes("tomorrow") ? toDateKey(addDays(new Date(), 1)) : toDateKey(new Date());
  const start = `${pad(hour)}:${pad(minute)}`;
  const title = message
    .replace(/\b(schedule|add|create|book|put|set up|today|tomorrow|at|for)\b/gi, " ")
    .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)?\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim() || "Life event";

  const event = createEvent({
    title: title.charAt(0).toUpperCase() + title.slice(1),
    date,
    start_time: start,
    end_time: addMinutes(start, 60),
    category: /\b(workout|gym|run|core|body|training|session)\b/i.test(message) ? "body" : "life",
    source: "chat"
  });

  return { intent: "create", message: `Scheduled ${event.title} on ${event.date} at ${event.start_time}.`, event };
}
