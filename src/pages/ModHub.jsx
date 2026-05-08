import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import ModCard from "../components/cyber/ModCard.jsx";
import CyberCard from "../components/cyber/CyberCard.jsx";
import { modStatuses, modTypes } from "../data/store.js";
import useTrackerData from "../hooks/useTrackerData.js";

export default function ModHub() {
  const { mods } = useTrackerData();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => mods.filter((mod) => {
    const matchesQuery = `${mod.name} ${mod.description} ${mod.notes}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (type === "all" || mod.type === type) && (status === "all" || mod.status === status);
  }), [mods, query, type, status]);

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Body design library</p>
          <h1>Goal Hub</h1>
        </div>
      </div>
      <CyberCard>
        <div className="filter-bar">
          <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search goals, routines, metrics" /></label>
          <select value={type} onChange={(event) => setType(event.target.value)}><option value="all">all types</option>{modTypes.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">all statuses</option>{modStatuses.map((item) => <option key={item}>{item}</option>)}</select>
        </div>
      </CyberCard>
      <div className="mod-grid">
        {filtered.map((mod) => <ModCard key={mod.id} mod={mod} />)}
      </div>
    </div>
  );
}
