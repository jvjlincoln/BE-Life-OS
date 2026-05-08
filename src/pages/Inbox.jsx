import { Bell, Bot, Mail, RefreshCw, ShieldAlert } from "lucide-react";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { generateLocalInboxDigest, saveInboxSettings } from "../data/inboxStore.js";
import useInboxData from "../hooks/useInboxData.js";
import { enableReminders } from "../utils/reminders.js";
import GoogleLogin from "../components/GoogleLogin.jsx";

export default function Inbox() {
  const { digests, settings } = useInboxData();
  const digest = digests[0];

  async function enableInboxNotifications() {
    const permission = await enableReminders();
    saveInboxSettings({ notificationsEnabled: permission === "granted" });
  }

  function updateTime(value) {
    saveInboxSettings({ digestTime: value });
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Inbox intelligence layer</p>
          <h1>Inbox</h1>
        </div>
        <button className="primary-button" type="button" onClick={generateLocalInboxDigest}>
          <RefreshCw size={16} />Generate Local Digest
        </button>
      </div>

      {/* Google OAuth Sign-In */}
      <div style={{ marginBottom: 24 }}>
        <GoogleLogin onSuccess={(credential) => {
          alert('Google sign-in successful!');
          // TODO: Use credential to call Gmail API
        }} onError={(err) => {
          alert('Google sign-in failed: ' + err);
        }} />
      </div>

      <div className="warning-strip">
        Gmail is connected to this Codex session, but B.E still needs a runtime Gmail OAuth/backend worker before it can read your inbox automatically every day.
      </div>

      <div className="stats-grid">
        <CyberCard className="stat-card"><Mail size={22} /><span>{digest.counts.inbox}</span><p>Inbox</p></CyberCard>
        <CyberCard className="stat-card"><Mail size={22} /><span>{digest.counts.unread}</span><p>Unread</p></CyberCard>
        <CyberCard className="stat-card"><Bot size={22} /><span>{digest.counts.updatesUnread}</span><p>Unread Updates</p></CyberCard>
        <CyberCard className="stat-card"><ShieldAlert size={22} /><span>{digest.counts.spam}</span><p>Spam</p></CyberCard>
      </div>

      <div className="inbox-grid">
        <CyberCard title="Daily Digest">
          <div className="inbox-digest-header">
            <div>
              <p className="mono-label">{digest.source}</p>
              <strong>{new Date(digest.created_at).toLocaleString()}</strong>
            </div>
            <StatusBadge value="planned" />
          </div>
          <div className="finance-list">
            {digest.buckets.map((bucket) => (
              <article key={bucket.name}>
                <div className="badge-row">
                  <strong>{bucket.name}</strong>
                  <StatusBadge value={bucket.priority === "high" ? "active" : bucket.priority === "medium" ? "medium" : "planned"} />
                </div>
                <p>{bucket.count} messages</p>
                <p>{bucket.summary}</p>
              </article>
            ))}
          </div>
        </CyberCard>

        <CyberCard title="Reminder Settings">
          <div className="reminder-panel">
            <p className="mono-label">Daily email briefing</p>
            <strong>{settings.notificationsEnabled ? "Notification armed" : "Not armed"}</strong>
            <small>Browser notifications work while B.E is open. A backend worker is needed for closed-app delivery.</small>
            <label>
              Digest time
              <input type="time" value={settings.digestTime} onChange={(event) => updateTime(event.target.value)} />
            </label>
            <button className="primary-button" type="button" onClick={enableInboxNotifications}>
              <Bell size={16} />Enable Daily Digest Notification
            </button>
          </div>
          <div className="finance-list">
            {digest.action_items.map((item) => (
              <article key={item}><p>{item}</p></article>
            ))}
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
