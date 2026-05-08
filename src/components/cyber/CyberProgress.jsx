export default function CyberProgress({ value = 0, size = "md" }) {
  const width = Math.max(0, Math.min(100, Number(value)));
  return (
    <div className={`cyber-progress ${size}`} aria-label={`Progress ${width}%`}>
      <span style={{ width: `${width}%` }} />
    </div>
  );
}
