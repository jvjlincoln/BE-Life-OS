import CyberCard from "../components/cyber/CyberCard.jsx";
import useTrackerData from "../hooks/useTrackerData.js";

export default function ActivityPage() {
  const { logs } = useTrackerData();
  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Body timeline</p>
          <h1>Progress Logs</h1>
        </div>
      </div>
      <CyberCard title="Timeline">
        <div className="timeline">
          {logs.map((log) => (
            <article key={log.id} className="timeline-item">
              <span />
              <div>
                <p>{log.action}</p>
                <small>{new Date(log.timestamp).toLocaleString()}</small>
              </div>
            </article>
          ))}
        </div>
      </CyberCard>
    </div>
  );
}
