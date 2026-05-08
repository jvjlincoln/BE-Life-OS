import { Link } from "react-router-dom";
import ActiveMods from "../components/dashboard/ActiveMods.jsx";
import DashboardStats from "../components/dashboard/DashboardStats.jsx";
import RecentActivity from "../components/dashboard/RecentActivity.jsx";
import BodySilhouette from "../components/cyber/BodySilhouette.jsx";
import CyberCard from "../components/cyber/CyberCard.jsx";
import CyberProgress from "../components/cyber/CyberProgress.jsx";
import useTrackerData from "../hooks/useTrackerData.js";
import { statsFor } from "../utils/analytics.js";

export default function Dashboard() {
  const { mods, logs } = useTrackerData();
  const stats = statsFor(mods);

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Control panel</p>
          <h1>Body Design System</h1>
        </div>
        <Link to="/goal-creator" className="primary-button">Design New Goal</Link>
      </div>
      <DashboardStats mods={mods} />
      <div className="dashboard-grid">
        <CyberCard title="Active Body Goals" className="wide">
          <ActiveMods mods={mods} />
        </CyberCard>
        <CyberCard title="Body Overview">
          <BodySilhouette mods={mods} selected="torso" />
        </CyberCard>
        <CyberCard title="Transformation Completion">
          <div className="completion-panel">
            <strong>{stats.average}%</strong>
            <CyberProgress value={stats.average} size="lg" />
            <p>Average completion across active and planned body-design protocols.</p>
          </div>
        </CyberCard>
        <CyberCard title="Life OS Fusion Slot">
          <div className="completion-panel">
            <p>Scheduling and finance now have their own Life OS panels: body actions, life tasks, and capital decisions can live beside each other without becoming the same thing.</p>
            <div className="form-actions">
              <Link to="/schedule" className="primary-button">Open Schedule</Link>
              <Link to="/inbox" className="primary-button">Open Inbox</Link>
              <Link to="/finance" className="primary-button">Open Advisor</Link>
              <Link to="/ai-coach" className="primary-button">Open Coach</Link>
            </div>
          </div>
        </CyberCard>
        <CyberCard title="Recent Activity" className="wide">
          <RecentActivity logs={logs} />
        </CyberCard>
      </div>
    </div>
  );
}
