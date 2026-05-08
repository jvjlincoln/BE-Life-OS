import { Link } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import useFinanceData from "../hooks/useFinanceData.js";

export default function FinanceTrades() {
  const { trades } = useFinanceData();
  const totalPL = trades.reduce((sum, trade) => sum + Number(trade.profit_loss || 0), 0);
  const open = trades.filter((trade) => trade.status === "open").length;
  const wins = trades.filter((trade) => trade.status === "win").length;
  const closed = trades.filter((trade) => trade.status === "win" || trade.status === "loss").length;

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Paper execution journal</p>
          <h1>Paper Trades</h1>
        </div>
      </div>
      <div className="stats-grid">
        <CyberCard className="stat-card"><span>${(10000 + totalPL).toFixed(0)}</span><p>Paper Portfolio</p></CyberCard>
        <CyberCard className="stat-card"><span>{totalPL >= 0 ? "+" : ""}${totalPL.toFixed(0)}</span><p>Total P/L</p></CyberCard>
        <CyberCard className="stat-card"><span>{open}</span><p>Open Trades</p></CyberCard>
        <CyberCard className="stat-card"><span>{closed ? Math.round((wins / closed) * 100) : "--"}{closed ? "%" : ""}</span><p>Win Rate</p></CyberCard>
      </div>
      <CyberCard title="All Paper Trades">
        <div className="finance-list">
          {trades.map((trade) => {
            const pl = Number(trade.profit_loss || 0);
            return (
              <Link to={`/finance/stock/${trade.stock_id}`} key={trade.id}>
                <article>
                  <div className="badge-row">
                    <strong>{trade.ticker} / ${Number(trade.investment_amount).toFixed(2)}</strong>
                    <StatusBadge value={trade.status} />
                  </div>
                  <p className={pl >= 0 ? "finance-profit" : "finance-loss"}>{pl >= 0 ? "+" : ""}${pl.toFixed(2)} / {Number(trade.profit_loss_percent || 0).toFixed(2)}%</p>
                </article>
              </Link>
            );
          })}
        </div>
      </CyberCard>
    </div>
  );
}
