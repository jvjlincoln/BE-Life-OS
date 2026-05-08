import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import CyberProgress from "../components/cyber/CyberProgress.jsx";
import { bodyParts, createMod, modStatuses, modTypes } from "../data/store.js";

const initial = {
  name: "",
  description: "",
  body_part: "head",
  type: "behavioral",
  status: "planned",
  progress: 0,
  target_weeks: 8,
  cadence: "",
  metric: "",
  notes: ""
};

export default function ModCreator() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) return;
    const mod = createMod(form);
    navigate(`/goal/${mod.id}`);
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Body design protocol</p>
          <h1>Goal Creator</h1>
        </div>
      </div>
      <CyberCard title="New Body Goal">
        <form className="cyber-form" onSubmit={submit}>
          <label>
            Name
            <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Core definition phase" required />
          </label>
          <label>
            Description
            <textarea value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Define the body outcome, routine, and constraints..." />
          </label>
          <div className="form-grid">
            <label>
              Body Part
              <select value={form.body_part} onChange={(event) => update("body_part", event.target.value)}>
                {bodyParts.map((part) => <option key={part.value} value={part.value}>{part.label}</option>)}
              </select>
            </label>
            <label>
              Type
              <select value={form.type} onChange={(event) => update("type", event.target.value)}>
                {modTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label>
              Status
              <select value={form.status} onChange={(event) => update("status", event.target.value)}>
                {modStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>
              Progress {form.progress}%
              <input type="range" min="0" max="100" value={form.progress} onChange={(event) => update("progress", event.target.value)} />
              <CyberProgress value={form.progress} />
            </label>
            <label>
              Target Weeks
              <input type="number" min="1" max="104" value={form.target_weeks} onChange={(event) => update("target_weeks", event.target.value)} />
            </label>
            <label>
              Cadence
              <input value={form.cadence} onChange={(event) => update("cadence", event.target.value)} placeholder="4 sessions per week" />
            </label>
            <label>
              Metric
              <input value={form.metric} onChange={(event) => update("metric", event.target.value)} placeholder="Visible abs, mile pace, weight trend..." />
            </label>
          </div>
          <label>
            Notes
            <textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Observations, workout split, nutrition notes, recovery limits..." />
          </label>
          <button className="primary-button" type="submit">Create Goal</button>
        </form>
      </CyberCard>
    </div>
  );
}
