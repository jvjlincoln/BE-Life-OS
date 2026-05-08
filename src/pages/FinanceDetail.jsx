import { ArrowLeft, Save, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CyberCard from "../components/cyber/CyberCard.jsx";
import StatusBadge from "../components/cyber/StatusBadge.jsx";
import { createPrediction, createTrade, deleteStock, generateLocalResearch, getStock, listPredictions, listResearchEntries, listTrades, updateStock, updateTrade } from "../data/financeStore.js";
import useFinanceData from "../hooks/useFinanceData.js";

export default function FinanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  useFinanceData();
  const stock = getStock(id);
  const [overview, setOverview] = useState(() => ({ notes: stock?.notes || "", status: stock?.status || "watching", tags: stock?.tags?.join(", ") || "" }));
  const [prediction, setPrediction] = useState({ target_price: "", target_date: "", confidence: "medium", notes: "" });
  const [trade, setTrade] = useState({ investment_amount: "", entry_price: "", notes: "" });

  if (!stock) {
    return (
      <CyberCard title="Asset Missing">
        <p className="empty-state">This tracked asset no longer exists.</p>
        <Link to="/finance" className="primary-button">Back to Advisor</Link>
      </CyberCard>
    );
  }

  const predictions = listPredictions(stock.id);
  const trades = listTrades(stock.id);
  const research = listResearchEntries(stock.id);

  function saveOverview(event) {
    event.preventDefault();
    updateStock(stock.id, {
      notes: overview.notes,
      status: overview.status,
      tags: overview.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
    });
  }

  function addPrediction(event) {
    event.preventDefault();
    if (!prediction.target_price || !prediction.target_date) return;
    createPrediction({ ...prediction, stock_id: stock.id, ticker: stock.ticker, status: "pending" });
    setPrediction({ target_price: "", target_date: "", confidence: "medium", notes: "" });
  }

  function addTrade(event) {
    event.preventDefault();
    if (!trade.investment_amount || !trade.entry_price) return;
    createTrade({
      ...trade,
      stock_id: stock.id,
      ticker: stock.ticker,
      entry_date: new Date().toISOString().slice(0, 10),
      current_value: Number(trade.investment_amount),
      profit_loss: 0,
      profit_loss_percent: 0,
      status: "open"
    });
    setTrade({ investment_amount: "", entry_price: "", notes: "" });
  }

  function remove() {
    deleteStock(stock.id);
    navigate("/finance");
  }

  return (
    <div className="page-stack">
      <div className="page-title">
        <div>
          <p className="mono-label">Asset dossier</p>
          <h1>{stock.ticker}</h1>
        </div>
        <div className="badge-row">
          <Link to="/finance" className="primary-button"><ArrowLeft size={16} />Advisor</Link>
          <button className="danger-button" type="button" onClick={remove}><Trash2 size={16} />Delete</button>
        </div>
      </div>

      <div className="finance-detail-grid">
        <CyberCard title={`${stock.name} Overview`}>
          <form className="cyber-form" onSubmit={saveOverview}>
            <label>Status<select value={overview.status} onChange={(event) => setOverview((current) => ({ ...current, status: event.target.value }))}><option>watching</option><option>active</option><option>archived</option></select></label>
            <label>Tags<input value={overview.tags} onChange={(event) => setOverview((current) => ({ ...current, tags: event.target.value }))} /></label>
            <label>Thesis Notes<textarea value={overview.notes} onChange={(event) => setOverview((current) => ({ ...current, notes: event.target.value }))} /></label>
            <button className="primary-button" type="submit"><Save size={16} />Save Thesis</button>
          </form>
        </CyberCard>

        <CyberCard title="Research Panel">
          <button className="primary-button" type="button" onClick={() => generateLocalResearch(stock)}><Sparkles size={16} />Generate Local Brief</button>
          <div className="finance-list">
            {research.map((entry) => (
              <article key={entry.id}>
                <small>{new Date(entry.created_date).toLocaleString()}</small>
                <strong>Summary</strong><p>{entry.summary}</p>
                <strong>Risks</strong><p>{entry.risks}</p>
                <strong>Opportunities</strong><p>{entry.opportunities}</p>
              </article>
            ))}
          </div>
        </CyberCard>

        <CyberCard title="New Prediction">
          <form className="cyber-form" onSubmit={addPrediction}>
            <label>Target Price<input type="number" step="0.01" value={prediction.target_price} onChange={(event) => setPrediction((current) => ({ ...current, target_price: event.target.value }))} /></label>
            <label>Target Date<input type="date" value={prediction.target_date} onChange={(event) => setPrediction((current) => ({ ...current, target_date: event.target.value }))} /></label>
            <label>Confidence<select value={prediction.confidence} onChange={(event) => setPrediction((current) => ({ ...current, confidence: event.target.value }))}><option>low</option><option>medium</option><option>high</option></select></label>
            <label>Notes<textarea value={prediction.notes} onChange={(event) => setPrediction((current) => ({ ...current, notes: event.target.value }))} /></label>
            <button className="primary-button" type="submit">Create Prediction</button>
          </form>
        </CyberCard>

        <CyberCard title="Predictions">
          <div className="finance-list">
            {predictions.map((item) => <PredictionRow key={item.id} item={item} />)}
          </div>
        </CyberCard>

        <CyberCard title="New Paper Trade">
          <form className="cyber-form" onSubmit={addTrade}>
            <label>Investment Amount<input type="number" step="0.01" value={trade.investment_amount} onChange={(event) => setTrade((current) => ({ ...current, investment_amount: event.target.value }))} /></label>
            <label>Entry Price<input type="number" step="0.01" value={trade.entry_price} onChange={(event) => setTrade((current) => ({ ...current, entry_price: event.target.value }))} /></label>
            <label>Notes<textarea value={trade.notes} onChange={(event) => setTrade((current) => ({ ...current, notes: event.target.value }))} /></label>
            <button className="primary-button" type="submit">Open Paper Trade</button>
          </form>
        </CyberCard>

        <CyberCard title="Paper Trades">
          <div className="finance-list">
            {trades.map((item) => <TradeRow key={item.id} trade={item} />)}
          </div>
        </CyberCard>
      </div>
    </div>
  );
}

function PredictionRow({ item }) {
  return (
    <article>
      <div className="badge-row">
        <strong>${Number(item.target_price).toFixed(2)}</strong>
        <StatusBadge value={item.status} />
      </div>
      <p>By {item.target_date} / confidence: {item.confidence}</p>
      {item.notes && <p>{item.notes}</p>}
    </article>
  );
}

function TradeRow({ trade }) {
  const [price, setPrice] = useState("");
  const profit = Number(trade.profit_loss || 0);

  function updateCurrent() {
    const currentPrice = Number(price);
    if (!currentPrice) return;
    const shares = Number(trade.investment_amount) / Number(trade.entry_price);
    const currentValue = shares * currentPrice;
    const pl = currentValue - Number(trade.investment_amount);
    updateTrade(trade.id, {
      current_value: Math.round(currentValue * 100) / 100,
      profit_loss: Math.round(pl * 100) / 100,
      profit_loss_percent: Math.round((pl / Number(trade.investment_amount)) * 10000) / 100
    });
    setPrice("");
  }

  return (
    <article>
      <div className="badge-row">
        <strong>${Number(trade.investment_amount).toFixed(2)} @ ${Number(trade.entry_price).toFixed(2)}</strong>
        <StatusBadge value={trade.status} />
      </div>
      <p className={profit >= 0 ? "finance-profit" : "finance-loss"}>{profit >= 0 ? "+" : ""}${profit.toFixed(2)} / {Number(trade.profit_loss_percent || 0).toFixed(2)}%</p>
      <div className="inline-action">
        <input type="number" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Current price" />
        <button type="button" onClick={updateCurrent}>Update</button>
      </div>
    </article>
  );
}
