import { useState } from "react";
import BodySilhouette from "../components/cyber/BodySilhouette.jsx";
import CyberCard from "../components/cyber/CyberCard.jsx";
import ModCard from "../components/cyber/ModCard.jsx";
import { bodyLabel } from "../data/store.js";
import useTrackerData from "../hooks/useTrackerData.js";

export default function BodyMap() {
  const { mods } = useTrackerData();
  const [selected, setSelected] = useState("head");
  const filtered = mods.filter((mod) => mod.body_part === selected);

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Human model interface</p>
          <h1>Body Map</h1>
        </div>
      </div>
      <div className="body-map-grid">
        <CyberCard title="Schematic">
          <BodySilhouette mods={mods} selected={selected} onSelect={setSelected} />
        </CyberCard>
        <CyberCard title={`${bodyLabel(selected)} Goals`} className="wide">
          <div className="mod-grid">
            {filtered.length ? filtered.map((mod) => <ModCard key={mod.id} mod={mod} />) : <p className="empty-state">No body goals assigned to this zone yet.</p>}
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
