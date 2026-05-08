import { Bot, Send } from "lucide-react";
import { useMemo, useState } from "react";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { bodyLabel, forecastFor } from "../data/store.js";
import useTrackerData from "../hooks/useTrackerData.js";

function generateCoachReply(message, mods) {
  const text = message.toLowerCase();
  const active = mods.filter((mod) => mod.status === "active");
  const soonest = [...active].sort((a, b) => forecastFor(a).remainingWeeks - forecastFor(b).remainingWeeks)[0];

  if (text.includes("log") || text.includes("today")) {
    return "Log the session against the body goal it supports, then update progress only if the effort actually moved the protocol forward. Once scheduling is fused in, this can become a calendar-aware daily check-in.";
  }

  if (text.includes("abs") || text.includes("core")) {
    return "For visible core changes, pair direct ab work with nutrition consistency and progressive overload. The app should treat 8-10 weeks as a realistic visual forecast window, then adjust based on logs.";
  }

  if (text.includes("run") || text.includes("cardio")) {
    return "Keep most cardio easy and repeatable. A useful schedule pattern is 2 easy sessions plus 1 faster or longer session each week, with recovery tracked as seriously as distance.";
  }

  if (soonest) {
    const forecast = forecastFor(soonest);
    return `${soonest.name} is the clearest active focus right now: ${forecast.stage}, roughly ${forecast.remainingWeeks} weeks remaining. Next best move: schedule the next ${soonest.cadence || "training session"} and log the metric: ${soonest.metric || "measurable progress"}.`;
  }

  return "Start by creating one active body goal with a clear cadence, timeline, and metric. The Life OS works best when the body system knows what must happen repeatedly.";
}

export default function AiCoach() {
  const { mods } = useTrackerData();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "coach",
      content: "Body OS coach online. I can help you turn body goals into repeatable protocols, forecast timelines, and prep tasks for the scheduling system."
    }
  ]);

  const activeFocus = useMemo(() => mods.filter((mod) => mod.status === "active").slice(0, 4), [mods]);

  function submit(event) {
    event.preventDefault();
    if (!input.trim()) return;
    const userMessage = { role: "user", content: input.trim() };
    const reply = { role: "coach", content: generateCoachReply(input, mods) };
    setMessages((current) => [...current, userMessage, reply]);
    setInput("");
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">AI planning interface</p>
          <h1>AI Coach</h1>
        </div>
      </div>
      <div className="coach-grid">
        <CyberCard title="Body Planning Chat" className="wide">
          <div className="chat-panel">
            {messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`chat-bubble ${message.role}`}>
                <Bot size={16} />
                <p>{message.content}</p>
              </div>
            ))}
          </div>
          <form className="coach-form" onSubmit={submit}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about abs, running, logging today, or scheduling a protocol..." />
            <button className="primary-button" type="submit"><Send size={16} />Send</button>
          </form>
        </CyberCard>
        <CyberCard title="Active Focus">
          <div className="focus-list">
            {activeFocus.map((mod) => {
              const forecast = forecastFor(mod);
              return (
                <article key={mod.id}>
                  <div className="badge-row">
                    <strong>{mod.name}</strong>
                    <StatusBadge value={mod.type} />
                  </div>
                  <p>{bodyLabel(mod.body_part)} / {forecast.stage}</p>
                  <small>{mod.cadence} / {forecast.remainingWeeks} weeks remaining</small>
                </article>
              );
            })}
          </div>
        </CyberCard>
      </div>
    </div>
  );
}
