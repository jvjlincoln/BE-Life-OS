const DIGEST_KEY = "be.inboxDigests.v1";
const SETTINGS_KEY = "be.inboxSettings.v1";

const seedDigest = {
  id: "gmail-snapshot-2026-05-08",
  source: "Gmail connector snapshot",
  created_at: new Date().toISOString(),
  counts: {
    inbox: 74,
    unread: 42,
    promotionsUnread: 7,
    updatesUnread: 30,
    socialUnread: 0,
    spam: 0
  },
  buckets: [
    {
      name: "Needs Attention",
      priority: "high",
      count: 0,
      summary: "No message bodies have been imported into B.E yet. This bucket is ready for important messages, deadlines, bills, work notices, and personal replies."
    },
    {
      name: "Unread Updates",
      priority: "medium",
      count: 30,
      summary: "Gmail reports 30 unread update-category messages. These are likely account updates, receipts, service notices, and automated status messages."
    },
    {
      name: "Promotions / Low Signal",
      priority: "low",
      count: 7,
      summary: "Gmail reports 7 unread promotions. These are likely lower-priority marketing messages unless a sender is personally important."
    },
    {
      name: "Spam",
      priority: "low",
      count: 0,
      summary: "Gmail reports no spam messages in the spam label."
    }
  ],
  action_items: [
    "Connect a runtime Gmail OAuth backend so B.E can refresh this digest automatically.",
    "Run a daily digest at the chosen reminder time.",
    "Classify unread messages into important, needs reply, FYI, promotions, and spam/noise."
  ]
};

const defaultSettings = {
  digestTime: "08:30",
  notificationsEnabled: false,
  includePromotions: true,
  includeSpam: false
};

function read(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("be:inbox"));
}

export function getInboxDigests() {
  return read(DIGEST_KEY, [seedDigest]).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function getLatestInboxDigest() {
  return getInboxDigests()[0] || seedDigest;
}

export function saveInboxDigest(digest) {
  const item = {
    id: crypto.randomUUID(),
    source: "Manual local digest",
    created_at: new Date().toISOString(),
    ...digest
  };
  write(DIGEST_KEY, [item, ...getInboxDigests()]);
  return item;
}

export function getInboxSettings() {
  return { ...defaultSettings, ...read(SETTINGS_KEY, defaultSettings) };
}

export function saveInboxSettings(settings) {
  write(SETTINGS_KEY, { ...getInboxSettings(), ...settings });
}

export function generateLocalInboxDigest() {
  const previous = getLatestInboxDigest();
  return saveInboxDigest({
    source: "Local AI digest placeholder",
    counts: previous.counts,
    buckets: previous.buckets,
    action_items: [
      "Review unread updates first because Gmail reports 30 unread update messages.",
      "Skim promotions in batch; do not let low-signal email interrupt body/schedule/finance work.",
      "Backend Gmail OAuth is required before B.E can refresh this automatically without Codex."
    ]
  });
}
