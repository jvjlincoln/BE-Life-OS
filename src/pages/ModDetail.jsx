import { Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import CyberProgress from "../components/cyber/CyberProgress.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { bodyParts, deleteMod, forecastFor, modStatuses, modTypes, updateMod } from "../data/store.js";
import useTrackerData from "../hooks/useTrackerData.js";

export default function ModDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { mods } = useTrackerData();
  const mod = mods.find((item) => item.id === id);
  const [form, setForm] = useState(mod);

  useEffect(() => setForm(mod), [mod]);

  if (!mod || !form) {
    return (
      <CyberCard title="Goal Missing">
        <p className="empty-state">This body goal is no longer active.</p>
        <Link className="primary-button" to="/goal-hub">Return to Goal Hub</Link>
      </CyberCard>
    );
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    updateMod(mod.id, form);
    navigate("/goal-hub");
  }

  function remove() {
    deleteMod(mod.id);
    navigate("/goal-hub");
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Body goal detail</p>
          <h1>{mod.name}</h1>
        </div>
        <div className="badge-row">
          <StatusBadge value={mod.status} />
          <StatusBadge value={mod.type} />
        </div>
      </div>
      <CyberCard title="Edit Body Protocol">
        <form className="cyber-form" onSubmit={submit}>
          <label>Name<input value={form.name} onChange={(event) => update("name", event.target.value)} required /></label>
          <label>Description<textarea value={form.description} onChange={(event) => update("description", event.target.value)} /></label>
          <div className="form-grid">
            <label>Body Part<select value={form.body_part} onChange={(event) => update("body_part", event.target.value)}>{bodyParts.map((part) => <option key={part.value} value={part.value}>{part.label}</option>)}</select></label>
            <label>Type<select value={form.type} onChange={(event) => update("type", event.target.value)}>{modTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Status<select value={form.status} onChange={(event) => update("status", event.target.value)}>{modStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label>Progress {form.progress}%<input type="range" min="0" max="100" value={form.progress} onChange={(event) => update("progress", event.target.value)} /><CyberProgress value={form.progress} /></label>
            <label>Target Weeks<input type="number" min="1" max="104" value={form.target_weeks} onChange={(event) => update("target_weeks", event.target.value)} /></label>
            <label>Cadence<input value={form.cadence} onChange={(event) => update("cadence", event.target.value)} /></label>
            <label>Metric<input value={form.metric} onChange={(event) => update("metric", event.target.value)} /></label>
          </div>
          <label>Notes<textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} /></label>
          <div className="forecast-strip">
            <span>Forecast</span>
            <strong>{forecastFor(form).stage}</strong>
            <small>Target: {forecastFor(form).targetDate.toLocaleDateString()} / about {forecastFor(form).remainingWeeks} weeks remaining</small>
          </div>
          <div className="form-actions">
            <button className="primary-button" type="submit"><Save size={16} />Save Changes</button>
            <button className="danger-button" type="button" onClick={remove}><Trash2 size={16} />Delete</button>
          </div>
        </form>
      </CyberCard>
    </div>
  );
}
