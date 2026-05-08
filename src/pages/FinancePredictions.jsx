import { Link } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import useFinanceData from "../hooks/useFinanceData.js";

export default function FinancePredictions() {
  const { predictions } = useFinanceData();
  const hit = predictions.filter((item) => item.status === "hit").length;
  const missed = predictions.filter((item) => item.status === "missed").length;
  const accuracy = hit + missed ? Math.round((hit / (hit + missed)) * 100) : null;

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Forecast journal</p>
          <h1>Predictions</h1>
        </div>
      </div>
      <div className="stats-grid">
        <CyberCard className="stat-card"><span>{predictions.length}</span><p>Total</p></CyberCard>
        <CyberCard className="stat-card"><span>{predictions.filter((item) => item.status === "pending").length}</span><p>Pending</p></CyberCard>
        <CyberCard className="stat-card"><span>{accuracy ?? "--"}{accuracy !== null ? "%" : ""}</span><p>Hit Rate</p></CyberCard>
        <CyberCard className="stat-card"><span>{missed}</span><p>Missed</p></CyberCard>
      </div>
      <CyberCard title="All Predictions">
        <div className="finance-list">
          {predictions.map((prediction) => (
            <Link to={`/finance/stock/${prediction.stock_id}`} key={prediction.id}>
              <article>
                <div className="badge-row">
                  <strong>{prediction.ticker} to ${Number(prediction.target_price).toFixed(2)}</strong>
                  <StatusBadge value={prediction.status} />
                </div>
                <p>By {prediction.target_date} / confidence: {prediction.confidence}</p>
              </article>
            </Link>
          ))}
        </div>
      </CyberCard>
    </div>
  );
}
