import { Activity, BarChart3, Bot, CalendarDays, Crosshair, Dumbbell, Gauge, Mail, Map, PlusCircle, Wallet } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: Gauge },
  { to: "/body-map", label: "Body Map", icon: Map },
  { to: "/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/inbox", label: "Inbox", icon: Mail },
  { to: "/finance", label: "Advisor", icon: Wallet },
  { to: "/analytics", label: "Forecasts", icon: BarChart3 },
  { to: "/goal-creator", label: "New Goal", icon: PlusCircle },
  { to: "/goal-hub", label: "Goal Hub", icon: Dumbbell },
  { to: "/activity", label: "Logs", icon: Activity },
  { to: "/ai-coach", label: "AI Coach", icon: Bot }
];

export default function CyberSidebar() {
  return (
    <aside className="cyber-sidebar">
      <NavLink to="/" className="brand">
        <Crosshair size={28} />
        <span>B.E</span>
      </NavLink>
      <nav className="nav-stack">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} end={to === "/"}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="system-status">
        <span className="status-dot" />
        <div>
          <p>System Online</p>
          <small>Body OS stable</small>
        </div>
      </div>
    </aside>
  );
}
