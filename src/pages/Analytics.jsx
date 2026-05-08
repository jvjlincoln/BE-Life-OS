import CyberCard from "../components/cyber/CyberCard.jsx";
import CyberProgress from "../components/cyber/CyberProgress.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { bodyLabel, forecastFor } from "../data/store.js";
import useTrackerData from "../hooks/useTrackerData.js";
import { sevenDayActivity, statsFor, statusDistribution, typeDistribution, zoneDistribution } from "../utils/analytics.js";

function Donut({ data }) {
  const total = Math.max(1, data.reduce((sum, item) => sum + item.value, 0));
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 42 42" className="donut">
        {data.map((item, index) => {
          const length = (item.value / total) * 100;
          const dash = `${length} ${100 - length}`;
          const segment = <circle key={item.name} cx="21" cy="21" r="15.9" strokeDasharray={dash} strokeDashoffset={-offset} className={`donut-segment s${index}`} />;
          offset += length;
          return segment;
        })}
      </svg>
      <div className="chart-legend">{data.map((item) => <span key={item.name}>{item.name}: {item.value}</span>)}</div>
    </div>
  );
}

function Radar({ data }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  const points = data.map((item, index) => {
    const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
    const radius = 18 + (item.value / max) * 62;
    return `${100 + Math.cos(angle) * radius},${100 + Math.sin(angle) * radius}`;
  }).join(" ");
  return (
    <svg className="radar" viewBox="0 0 200 200">
      {[30, 55, 80].map((radius) => <circle key={radius} cx="100" cy="100" r={radius} />)}
      <polygon points={points} />
      {data.map((item, index) => {
        const angle = (Math.PI * 2 * index) / data.length - Math.PI / 2;
        return <text key={item.name} x={100 + Math.cos(angle) * 90} y={104 + Math.sin(angle) * 90}>{item.name.split(" ")[0]}</text>;
      })}
    </svg>
  );
}

export default function Analytics() {
  const { mods, logs } = useTrackerData();
  const stats = statsFor(mods);
  const byStatus = statusDistribution(mods);
  const activity = sevenDayActivity(logs);
  const leaderboard = [...mods].sort((a, b) => b.progress - a.progress).slice(0, 8);

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Transformation forecasting</p>
          <h1>Forecasts</h1>
        </div>
      </div>
      <div className="analytics-grid">
        <CyberCard title="Zone Distribution"><Radar data={zoneDistribution(mods)} /></CyberCard>
        <CyberCard title="Protocol Breakdown"><Donut data={typeDistribution(mods)} /></CyberCard>
        <CyberCard title="Body Design Completion"><div className="ring" style={{ "--value": `${stats.average}%` }}><strong>{stats.average}%</strong></div></CyberCard>
        <CyberCard title="Status Matrix"><div className="matrix">{byStatus.map((item) => <div key={item.name}><StatusBadge value={item.name} /><strong>{item.value}</strong></div>)}</div></CyberCard>
        <CyberCard title="Active Progress" className="wide">{mods.filter((mod) => mod.status === "active").map((mod) => <div className="bar-row" key={mod.id}><span>{mod.name}</span><CyberProgress value={mod.progress} /></div>)}</CyberCard>
        <CyberCard title="7-Day Activity" className="wide"><div className="line-chart">{activity.map((item) => <div key={item.label} style={{ "--height": `${Math.max(8, item.value * 28)}px` }}><span /><small>{item.label}</small></div>)}</div></CyberCard>
        <CyberCard title="Transformation Timeline" className="wide leaderboard">
          {[...mods].sort((a, b) => forecastFor(a).targetDate - forecastFor(b).targetDate).map((mod) => {
            const forecast = forecastFor(mod);
            return (
              <div key={mod.id} className="leader-row">
                <span>{forecast.remainingWeeks}w</span>
                <strong>{mod.name}</strong>
                <small>{forecast.targetDate.toLocaleDateString()}</small>
                <CyberProgress value={mod.progress} />
              </div>
            );
          })}
        </CyberCard>
        <CyberCard title="Goal Leaderboard" className="wide leaderboard">
          {leaderboard.map((mod, index) => (
            <div key={mod.id} className="leader-row">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{mod.name}</strong>
              <small>{bodyLabel(mod.body_part)}</small>
              <CyberProgress value={mod.progress} />
            </div>
          ))}
        </CyberCard>
      </div>
    </div>
  );
}
