import { bodyParts, modStatuses, modTypes } from "../data/store.js";

export function statsFor(mods) {
  const total = mods.length;
  const active = mods.filter((mod) => mod.status === "active").length;
  const planned = mods.filter((mod) => mod.status === "planned").length;
  const completed = mods.filter((mod) => mod.status === "completed").length;
  const average = total ? Math.round(mods.reduce((sum, mod) => sum + Number(mod.progress), 0) / total) : 0;
  return { total, active, planned, completed, average };
}

export function countsBy(items, key, buckets) {
  return buckets.map((bucket) => ({
    name: bucket,
    value: items.filter((item) => item[key] === bucket).length
  }));
}

export function zoneDistribution(mods) {
  return bodyParts.map((part) => ({
    name: part.label,
    value: mods.filter((mod) => mod.body_part === part.value).length
  }));
}

export function typeDistribution(mods) {
  return countsBy(mods, "type", modTypes);
}

export function statusDistribution(mods) {
  return countsBy(mods, "status", modStatuses);
}

export function sevenDayActivity(logs) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const label = date.toLocaleDateString(undefined, { weekday: "short" });
    const iso = date.toISOString().slice(0, 10);
    return {
      label,
      value: logs.filter((log) => log.timestamp.slice(0, 10) === iso).length
    };
  });
}
