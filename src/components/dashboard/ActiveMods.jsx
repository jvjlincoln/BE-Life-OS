import { Link } from "react-router-dom";
import ModCard from "../cyber/ModCard.jsx";

export default function ActiveMods({ mods }) {
  const active = mods.filter((mod) => mod.status === "active").slice(0, 6);
  return (
    <div className="mod-grid">
      {active.map((mod) => (
        <ModCard key={mod.id} mod={mod} />
      ))}
      <Link to="/goal-creator" className="install-shortcut">
        <span>+</span>
        Add Goal
      </Link>
    </div>
  );
}
