export default function RecentActivity({ logs }) {
  return (
    <div className="timeline compact">
      {logs.slice(0, 10).map((log) => (
        <article key={log.id} className="timeline-item">
          <span />
          <div>
            <p>{log.action}</p>
            <small>{new Date(log.timestamp).toLocaleString()}</small>
          </div>
        </article>
      ))}
    </div>
  );
}
