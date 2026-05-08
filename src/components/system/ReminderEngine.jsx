import { useEffect } from "react";
import { getLatestInboxDigest, getInboxSettings } from "../../data/inboxStore.js";
import useScheduleData from "../../hooks/useScheduleData.js";
import { dueReminderNotifications, getNotificationPermission, getReminderSettings, sendReminder } from "../../utils/reminders.js";

const INBOX_FIRED_KEY = "be.inboxDigestFired.v1";

export default function ReminderEngine() {
  const events = useScheduleData();

  useEffect(() => {
    const tick = () => {
      const settings = getReminderSettings();
      for (const notification of dueReminderNotifications(events, new Date(), settings)) {
        sendReminder(notification);
      }
      sendInboxDigestIfDue();
    };

    tick();
    const interval = window.setInterval(tick, 30000);
    return () => window.clearInterval(interval);
  }, [events]);

  return null;
}

function sendInboxDigestIfDue() {
  const settings = getInboxSettings();
  if (!settings.notificationsEnabled || getNotificationPermission() !== "granted") return;

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (currentTime !== settings.digestTime) return;

  const fired = localStorage.getItem(INBOX_FIRED_KEY);
  if (fired === today) return;

  const digest = getLatestInboxDigest();
  new Notification("Daily Inbox Digest", {
    body: `${digest.counts.unread} unread. ${digest.counts.updatesUnread} updates, ${digest.counts.promotionsUnread} promotions, ${digest.counts.spam} spam.`,
    tag: `inbox-digest-${today}`
  });
  localStorage.setItem(INBOX_FIRED_KEY, today);
}
