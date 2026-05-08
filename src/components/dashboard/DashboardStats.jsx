import { Activity, CheckCircle2, Cpu, Sparkles } from "lucide-react";
import { statsFor } from "../../utils/analytics.js";
import CyberCard from "../cyber/CyberCard.jsx";

const items = [
  { key: "total", label: "Body Goals", icon: Cpu },
  { key: "active", label: "Active", icon: Activity },
  { key: "planned", label: "Planned", icon: Sparkles },
  { key: "completed", label: "Completed", icon: CheckCircle2 }
];

export default function DashboardStats({ mods }) {
  const stats = statsFor(mods);
  return (
    <div className="stats-grid">
      {items.map(({ key, label, icon: Icon }) => (
        <CyberCard key={key} className="stat-card">
          <Icon size={22} />
          <span>{stats[key]}</span>
          <p>{label}</p>
        </CyberCard>
      ))}
    </div>
  );
}
