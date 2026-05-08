const SETTINGS_KEY = "be.reminderSettings.v1";
const FIRED_KEY = "be.remindersFired.v1";

const defaultSettings = {
  enabled: false,
  minutesBefore: 10,
  startAlert: true
};

export function getReminderSettings() {
  try {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") };
  } catch {
    return defaultSettings;
  }
}

export function saveReminderSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...getReminderSettings(), ...settings }));
  window.dispatchEvent(new Event("be:reminders"));
}

export function getNotificationPermission() {
  if (!("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function enableReminders() {
  if (!("Notification" in window)) {
    saveReminderSettings({ enabled: false });
    return "unsupported";
  }

  const permission = Notification.permission === "granted"
    ? "granted"
    : await Notification.requestPermission();

  saveReminderSettings({ enabled: permission === "granted" });
  return permission;
}

export function disableReminders() {
  saveReminderSettings({ enabled: false });
}

export function dueReminderNotifications(events, now = new Date(), settings = getReminderSettings()) {
  if (!settings.enabled) return [];
  const fired = readFired();
  const due = [];

  for (const event of events) {
    const start = eventStartDate(event);
    const diffMinutes = Math.round((start.getTime() - now.getTime()) / 60000);

    if (diffMinutes === Number(settings.minutesBefore)) {
      const id = `${event.id}:before:${event.date}`;
      if (!fired[id]) {
        due.push({
          id,
          title: `Reminder: ${event.title}`,
          body: `${event.start_time} today. ${event.notes || "Upcoming Life OS event."}`
        });
      }
    }

    if (settings.startAlert && diffMinutes === 0) {
      const id = `${event.id}:start:${event.date}`;
      if (!fired[id]) {
        due.push({
          id,
          title: `Starting now: ${event.title}`,
          body: `${event.start_time}-${event.end_time}. ${event.notes || "Life OS event is starting."}`
        });
      }
    }
  }

  return due;
}

export function sendReminder(notification) {
  if (getNotificationPermission() !== "granted") return false;
  new Notification(notification.title, {
    body: notification.body,
    tag: notification.id,
    silent: false
  });
  const fired = readFired();
  fired[notification.id] = new Date().toISOString();
  localStorage.setItem(FIRED_KEY, JSON.stringify(pruneFired(fired)));
  return true;
}

function eventStartDate(event) {
  const [year, month, day] = event.date.split("-").map(Number);
  const [hour, minute] = event.start_time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function readFired() {
  try {
    return JSON.parse(localStorage.getItem(FIRED_KEY) || "{}");
  } catch {
    return {};
  }
}

function pruneFired(fired) {
  const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 7;
  return Object.fromEntries(
    Object.entries(fired).filter(([, timestamp]) => new Date(timestamp).getTime() > cutoff)
  );
}
