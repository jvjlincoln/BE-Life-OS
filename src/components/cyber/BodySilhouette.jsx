import { bodyLabel, bodyParts } from "../../data/store.js";
import CyberProgress from "./CyberProgress.jsx";
import StatusBadge from "./StatusBadge.jsx";

const zones = {
  head: { cx: 100, cy: 34, rx: 25, ry: 25 },
  torso: { x: 67, y: 70, width: 66, height: 98, rx: 24 },
  left_arm: { x: 35, y: 76, width: 24, height: 100, rx: 14 },
  right_arm: { x: 141, y: 76, width: 24, height: 100, rx: 14 },
  left_leg: { x: 72, y: 165, width: 24, height: 110, rx: 14 },
  right_leg: { x: 104, y: 165, width: 24, height: 110, rx: 14 }
};

export default function BodySilhouette({ mods = [], selected, onSelect }) {
  return (
    <div className="body-wrap">
      <svg viewBox="0 0 200 300" className="body-svg" role="img" aria-label="Interactive body schematic">
        <defs>
          <filter id="cyanGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {bodyParts.map((part) => {
          const zoneMods = mods.filter((mod) => mod.body_part === part.value);
          const isSelected = selected === part.value;
          const className = `body-zone ${zoneMods.length ? "has-mods" : ""} ${isSelected ? "selected" : ""}`;
          const shape = zones[part.value];
          return (
            <g key={part.value} onClick={() => onSelect?.(part.value)} className={className} tabIndex="0">
              {"cx" in shape ? <ellipse {...shape} /> : <rect {...shape} />}
              {zoneMods.length > 0 && <circle className="zone-pulse" cx={"cx" in shape ? shape.cx : shape.x + shape.width / 2} cy={"cy" in shape ? shape.cy : shape.y + shape.height / 2} r="8" />}
              <title>{`${part.label}: ${zoneMods.length} goals`}</title>
            </g>
          );
        })}
        <line className="body-spine" x1="100" y1="68" x2="100" y2="274" />
      </svg>
      <div className="body-popovers">
        {bodyParts.map((part) => {
          const zoneMods = mods.filter((mod) => mod.body_part === part.value);
          if (!zoneMods.length) return null;
          return (
            <div key={part.value} className={`zone-popover ${selected === part.value ? "active" : ""}`}>
              <strong>{bodyLabel(part.value)}</strong>
              {zoneMods.slice(0, 3).map((mod) => (
                <div className="mini-mod" key={mod.id}>
                  <span>{mod.name}</span>
                  <StatusBadge value={mod.status} />
                  <CyberProgress value={mod.progress} size="sm" />
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
