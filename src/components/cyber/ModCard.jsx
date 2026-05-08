import { Link } from "react-router-dom";
import { bodyLabel, forecastFor } from "../../data/store.js";
import CyberProgress from "./CyberProgress.jsx";
import StatusBadge from "./StatusBadge.jsx";

export default function ModCard({ mod }) {
  const forecast = forecastFor(mod);
  return (
    <Link to={`/goal/${mod.id}`} className="mod-card">
      <div className="mod-card-top">
        <div>
          <p className="mono-label">{bodyLabel(mod.body_part)}</p>
          <h3>{mod.name}</h3>
        </div>
        <StatusBadge value={mod.status} />
      </div>
      <p>{mod.description || "No protocol description logged."}</p>
      <div className="badge-row">
        <StatusBadge value={mod.type} />
        <span className="mono-label">{forecast.stage}</span>
        <span className="mono-label">{forecast.remainingWeeks}w left</span>
      </div>
      <CyberProgress value={mod.progress} />
    </Link>
  );
}
