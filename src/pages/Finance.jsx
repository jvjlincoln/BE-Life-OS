import { Archive, Eye, Plus, Search, TrendingUp, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { createStock, financeStats } from "../data/financeStore.js";
import useFinanceData from "../hooks/useFinanceData.js";

export default function Finance() {
  const { stocks } = useFinanceData();
  const stats = financeStats();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ ticker: "", name: "", tags: "" });

  const filtered = useMemo(() => stocks.filter((stock) => {
    const matches = `${stock.ticker} ${stock.name} ${stock.tags?.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    return matches && (filter === "all" || stock.status === filter);
  }), [stocks, query, filter]);

  function submit(event) {
    event.preventDefault();
    if (!form.ticker.trim() || !form.name.trim()) return;
    createStock({
      ticker: form.ticker,
      name: form.name,
      status: "watching",
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    });
    setForm({ ticker: "", name: "", tags: "" });
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Financial planning layer</p>
          <h1>Advisor</h1>
        </div>
        <div className="badge-row">
          <Link to="/finance/predictions" className="primary-button">Predictions</Link>
          <Link to="/finance/trades" className="primary-button">Paper Trades</Link>
        </div>
      </div>

      <div className="warning-strip">
        Paper trading and research journal only. This is not investment advice and does not execute real trades.
      </div>

      <div className="stats-grid">
        <CyberCard className="stat-card"><TrendingUp size={22} /><span>{stats.stocks}</span><p>Tracked Assets</p></CyberCard>
        <CyberCard className="stat-card"><Wallet size={22} /><span>{stats.openTrades}</span><p>Open Paper Trades</p></CyberCard>
        <CyberCard className="stat-card"><TrendingUp size={22} /><span>{stats.totalPL >= 0 ? "+" : ""}${stats.totalPL.toFixed(0)}</span><p>Paper P/L</p></CyberCard>
        <CyberCard className="stat-card"><Eye size={22} /><span>{stats.predictionAccuracy ?? "--"}{stats.predictionAccuracy !== null ? "%" : ""}</span><p>Prediction Hit Rate</p></CyberCard>
      </div>

      <div className="finance-grid">
        <CyberCard title="Watchlist" className="wide">
          <div className="filter-bar">
            <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tickers, names, tags" /></label>
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">all statuses</option>
              <option value="watching">watching</option>
              <option value="active">active</option>
              <option value="archived">archived</option>
            </select>
          </div>
          <div className="finance-card-grid">
            {filtered.map((stock) => <StockTile key={stock.id} stock={stock} />)}
          </div>
        </CyberCard>

        <CyberCard title="Add Asset">
          <form className="cyber-form" onSubmit={submit}>
            <label>Ticker<input value={form.ticker} onChange={(event) => setForm((current) => ({ ...current, ticker: event.target.value }))} placeholder="AAPL" /></label>
            <label>Name<input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Apple Inc." /></label>
            <label>Tags<textarea value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))} placeholder="tech, long-term, volatile" /></label>
            <button className="primary-button" type="submit"><Plus size={16} />Add Asset</button>
          </form>
        </CyberCard>
      </div>
    </div>
  );
}

function StockTile({ stock }) {
  const Icon = stock.status === "archived" ? Archive : stock.status === "active" ? TrendingUp : Eye;
  return (
    <Link to={`/finance/stock/${stock.id}`} className="stock-tile">
      <div className="mod-card-top">
        <div>
          <p className="mono-label">{stock.name}</p>
          <h3>{stock.ticker}</h3>
        </div>
        <Icon size={18} />
      </div>
      <StatusBadge value={stock.status} />
      <div className="tag-row">{stock.tags?.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <p>{stock.notes || "No thesis notes yet."}</p>
    </Link>
  );
}
