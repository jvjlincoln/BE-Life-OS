export default function StatusBadge({ value }) {
  return <span className={`status-badge ${value}`}>{value}</span>;
}
