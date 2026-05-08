import { Link } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";

export default function NotFound() {
  return (
    <CyberCard title="Signal Lost">
      <p className="empty-state">No Life OS panel exists at this route.</p>
      <Link className="primary-button" to="/">Return to Dashboard</Link>
    </CyberCard>
  );
}
