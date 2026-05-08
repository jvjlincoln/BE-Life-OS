const MODS_KEY = "be.bodyGoals.v1";
const LOGS_KEY = "be.bodyLogs.v1";
const BODY_PROTOCOL_VERSION_KEY = "be.bodyGoals.protocolVersion.v1";
const BODY_PROTOCOL_VERSION = "2026-05-06-body-routines";

export const bodyParts = [
  { value: "head", label: "Head" },
  { value: "torso", label: "Torso" },
  { value: "left_arm", label: "Left Arm" },
  { value: "right_arm", label: "Right Arm" },
  { value: "left_leg", label: "Left Leg" },
  { value: "right_leg", label: "Right Leg" }
];

export const modTypes = ["strength", "cardio", "mobility", "nutrition", "recovery", "habit"];
export const modStatuses = ["planned", "active", "completed"];

const seedMods = [
  {
    id: "goal-core-definition",
    name: "Core Definition Phase",
    description: "Ab training, calorie awareness, and progressive core work aimed at visible midsection definition.",
    body_part: "torso",
    type: "strength",
    status: "active",
    progress: 42,
    target_weeks: 10,
    cadence: "4 focused core sessions per week",
    metric: "Visible ab definition and stronger bracing",
    notes: "Expect early changes around weeks 4-6, stronger visual changes around weeks 8-10 with nutrition consistency.",
    created_at: offsetDate(6)
  },
  {
    id: "goal-cardio-engine",
    name: "Cardio Engine Build",
    description: "Zone 2 running base with one weekly faster interval day.",
    body_part: "torso",
    type: "cardio",
    status: "active",
    progress: 54,
    target_weeks: 8,
    cadence: "3 runs per week",
    metric: "Longer runs, lower perceived effort, better recovery",
    notes: "Keep most runs easy. Endurance usually becomes noticeable before the mirror changes.",
    created_at: offsetDate(5)
  },
  {
    id: "goal-sleep-recovery",
    name: "Sleep Recovery Lock",
    description: "Consistent bedtime, wind-down routine, and recovery scoring.",
    body_part: "head",
    type: "recovery",
    status: "planned",
    progress: 12,
    target_weeks: 4,
    cadence: "Nightly routine",
    metric: "Sleep latency, wake energy, recovery quality",
    notes: "Start after baseline sleep log reaches 7 days.",
    created_at: offsetDate(4)
  },
  {
    id: "goal-upper-frame",
    name: "Upper Frame Builder",
    description: "Pull, push, and grip progression for shoulders, arms, and upper-back shape.",
    body_part: "right_arm",
    type: "strength",
    status: "active",
    progress: 77,
    target_weeks: 12,
    cadence: "3 upper-body sessions per week",
    metric: "Shoulder width, arm strength, pull volume",
    notes: "Balance pushing and pulling so posture keeps improving.",
    created_at: offsetDate(3)
  },
  {
    id: "goal-posture-reset",
    name: "Posture Reset",
    description: "Thoracic mobility, scapular control, and daily posture cues.",
    body_part: "torso",
    type: "mobility",
    status: "completed",
    progress: 100,
    target_weeks: 6,
    cadence: "Daily 8-minute reset",
    metric: "Standing posture and desk comfort",
    notes: "Maintenance protocol only.",
    created_at: offsetDate(10)
  },
  {
    id: "goal-leg-capacity",
    name: "Leg Capacity Block",
    description: "Lower-body strength and conditioning to improve power and running durability.",
    body_part: "left_leg",
    type: "strength",
    status: "planned",
    progress: 25,
    target_weeks: 9,
    cadence: "2 leg sessions plus run support",
    metric: "Squat pattern, hill stamina, knee comfort",
    notes: "Ramp carefully so running and lifting do not fight each other.",
    created_at: offsetDate(2)
  }
];

const seedLogs = [
  logSeed("Body OS initialized with baseline goals", "system", "Core", 7),
  logSeed("Created Core Definition Phase", "goal-core-definition", "Core Definition Phase", 6),
  logSeed("Cardio Engine Build moved to active", "goal-cardio-engine", "Cardio Engine Build", 5),
  logSeed("Upper Frame Builder progress updated to 77%", "goal-upper-frame", "Upper Frame Builder", 2),
  logSeed("Posture Reset completed", "goal-posture-reset", "Posture Reset", 1)
];

function offsetDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

function logSeed(action, mod_id, mod_name, daysAgo) {
  return {
    id: crypto.randomUUID(),
    action,
    mod_id,
    mod_name,
    timestamp: offsetDate(daysAgo)
  };
}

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
  window.dispatchEvent(new Event("be:data"));
}

export function getMods() {
  return ensureRequestedBodyProtocols(read(MODS_KEY, seedMods)).map(normalizeMod).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function getLogs() {
  return read(LOGS_KEY, seedLogs).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function createMod(payload) {
  const mod = {
    id: crypto.randomUUID(),
    name: payload.name.trim(),
    description: payload.description.trim(),
    body_part: payload.body_part,
    type: payload.type,
    status: payload.status,
    progress: Number(payload.progress || 0),
    target_weeks: Number(payload.target_weeks || 8),
    cadence: payload.cadence.trim(),
    metric: payload.metric.trim(),
    notes: payload.notes.trim(),
    created_at: new Date().toISOString()
  };
  write(MODS_KEY, [mod, ...getMods()]);
  createLog(`Created body goal: ${mod.name}`, mod.id, mod.name);
  return mod;
}

export function updateMod(id, payload) {
  const mods = getMods();
  const previous = mods.find((mod) => mod.id === id);
  const next = mods.map((mod) => (mod.id === id ? normalizeMod({ ...mod, ...payload, progress: Number(payload.progress), target_weeks: Number(payload.target_weeks || 8) }) : mod));
  write(MODS_KEY, next);

  const changes = [];
  if (previous && previous.progress !== Number(payload.progress)) changes.push(`progress ${payload.progress}%`);
  if (previous && previous.status !== payload.status) changes.push(`status ${payload.status}`);
  createLog(`Updated ${payload.name}${changes.length ? `: ${changes.join(", ")}` : ""}`, id, payload.name);
}

export function deleteMod(id) {
  const mods = getMods();
  const mod = mods.find((item) => item.id === id);
  write(MODS_KEY, mods.filter((item) => item.id !== id));
  createLog(`Archived body goal: ${mod?.name || "goal"}`, id, mod?.name || "Unknown goal");
}

export function createLog(action, mod_id = "", mod_name = "") {
  const log = {
    id: crypto.randomUUID(),
    action,
    mod_id,
    mod_name,
    timestamp: new Date().toISOString()
  };
  write(LOGS_KEY, [log, ...getLogs()]);
  return log;
}

export function bodyLabel(value) {
  return bodyParts.find((part) => part.value === value)?.label || value;
}

export function normalizeMod(mod) {
  return {
    target_weeks: 8,
    cadence: "3 sessions per week",
    metric: "Visible and measurable progress",
    ...mod
  };
}

export function forecastFor(mod) {
  const weeks = Math.max(1, Number(mod.target_weeks || 8));
  const remaining = Math.max(0, 100 - Number(mod.progress || 0));
  const remainingWeeks = Math.ceil((remaining / 100) * weeks);
  const start = mod.created_at ? new Date(mod.created_at) : new Date();
  const target = new Date(start);
  target.setDate(target.getDate() + weeks * 7);

  return {
    weeks,
    remainingWeeks,
    targetDate: target,
    stage: Number(mod.progress) >= 100 ? "maintenance" : Number(mod.progress) >= 70 ? "visible refinement" : Number(mod.progress) >= 35 ? "adaptation window" : "foundation phase"
  };
}

function ensureRequestedBodyProtocols(mods) {
  if (localStorage.getItem(BODY_PROTOCOL_VERSION_KEY) === BODY_PROTOCOL_VERSION) return mods;
  const existingIds = new Set(mods.map((mod) => mod.id));
  const requested = [
    {
      id: "goal-glute-cupping",
      name: "Glute Suction Cupping",
      description: "Twice-daily glute suction cupping protocol.",
      body_part: "torso",
      type: "experimental",
      status: "active",
      progress: 0,
      target_weeks: 12,
      cadence: "Twice daily at 7 AM and 11 PM",
      metric: "Consistency, comfort, skin response; growth projection not set",
      notes: "Supposed fat-storage enhancement is unverified in-app. No growth timeline projection. Calorie surplus still to be decided.",
      created_at: new Date().toISOString()
    },
    {
      id: "goal-breast-pumping",
      name: "Breast Pumping Routine",
      description: "Morning and nighttime breast pumping routine.",
      body_part: "torso",
      type: "experimental",
      status: "active",
      progress: 0,
      target_weeks: 12,
      cadence: "Daily at 7 AM and 11 PM",
      metric: "Consistency, comfort, tolerance, notes",
      notes: "Track response and comfort. No medical or growth projection attached.",
      created_at: new Date().toISOString()
    },
    {
      id: "goal-lions-mane",
      name: "Lion's Mane Brain Health",
      description: "Every-three-days Lion's Mane supplement reminder.",
      body_part: "head",
      type: "recovery",
      status: "active",
      progress: 0,
      target_weeks: 8,
      cadence: "Every 3 days at 8 AM",
      metric: "Mood, focus, memory, subjective brain health notes",
      notes: "Supplement reminder only. Track dose/brand separately if needed.",
      created_at: new Date().toISOString()
    },
    {
      id: "goal-daily-meditation",
      name: "Daily Meditation",
      description: "Daily meditation for focus, regulation, and mental clarity.",
      body_part: "head",
      type: "habit",
      status: "active",
      progress: 0,
      target_weeks: 8,
      cadence: "Daily at 7:35 AM",
      metric: "Minutes completed, calm, focus",
      notes: "Scheduled after the morning body routine.",
      created_at: new Date().toISOString()
    },
    {
      id: "goal-calorie-surplus",
      name: "Calorie Surplus Decision",
      description: "Decide whether and how to run a calorie surplus.",
      body_part: "torso",
      type: "nutrition",
      status: "planned",
      progress: 0,
      target_weeks: 2,
      cadence: "Research and decide",
      metric: "Surplus target, protein target, tracking method",
      notes: "To be decided. Keep separate from body routine until numbers are chosen.",
      created_at: new Date().toISOString()
    }
  ].filter((mod) => !existingIds.has(mod.id));

  const next = [...requested, ...mods];
  localStorage.setItem(MODS_KEY, JSON.stringify(next));
  localStorage.setItem(BODY_PROTOCOL_VERSION_KEY, BODY_PROTOCOL_VERSION);
  return next;
}
