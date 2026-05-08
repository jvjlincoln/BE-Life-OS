const STOCKS_KEY = "be.finance.stocks.v1";
const PREDICTIONS_KEY = "be.finance.predictions.v1";
const TRADES_KEY = "be.finance.trades.v1";
const RESEARCH_KEY = "be.finance.research.v1";

const seedStocks = [
  {
    id: "stk-nvda",
    ticker: "NVDA",
    name: "NVIDIA Corp.",
    status: "active",
    tags: ["ai", "semiconductors", "watch-volatility"],
    notes: "Track AI infrastructure demand, margins, and valuation compression risk.",
    created_date: offsetDate(16),
    updated_date: offsetDate(1)
  },
  {
    id: "stk-msft",
    ticker: "MSFT",
    name: "Microsoft Corp.",
    status: "watching",
    tags: ["cloud", "ai", "quality"],
    notes: "Watch Azure growth and AI monetization.",
    created_date: offsetDate(12),
    updated_date: offsetDate(2)
  },
  {
    id: "stk-spy",
    ticker: "SPY",
    name: "S&P 500 ETF",
    status: "watching",
    tags: ["index", "macro"],
    notes: "Use as a market baseline before judging single-stock ideas.",
    created_date: offsetDate(20),
    updated_date: offsetDate(4)
  }
];

const seedPredictions = [
  {
    id: "pred-nvda-1",
    stock_id: "stk-nvda",
    ticker: "NVDA",
    target_price: 980,
    target_date: futureDate(45),
    confidence: "medium",
    notes: "Bull case depends on continued data-center strength.",
    status: "pending",
    created_date: offsetDate(5)
  }
];

const seedTrades = [
  {
    id: "trade-msft-1",
    stock_id: "stk-msft",
    ticker: "MSFT",
    investment_amount: 1200,
    entry_price: 410,
    entry_date: offsetDate(7).slice(0, 10),
    current_value: 1268,
    profit_loss: 68,
    profit_loss_percent: 5.67,
    status: "open",
    notes: "Paper trade only. Testing quality-compounder thesis.",
    created_date: offsetDate(7)
  }
];

const seedResearch = [
  {
    id: "res-nvda-1",
    stock_id: "stk-nvda",
    summary: "AI infrastructure demand remains the central thesis, but valuation requires strict risk controls.",
    risks: "Multiple compression, supply-chain bottlenecks, hyperscaler capex slowdown.",
    opportunities: "Data-center expansion, software ecosystem, enterprise AI adoption.",
    created_date: offsetDate(3)
  }
];

function offsetDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

function futureDate(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

function read(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("be:finance"));
}

function sortByDate(items, key = "created_date") {
  return [...items].sort((a, b) => new Date(b[key] || 0) - new Date(a[key] || 0));
}

export function listStocks() {
  return sortByDate(read(STOCKS_KEY, seedStocks), "updated_date");
}

export function getStock(id) {
  return listStocks().find((stock) => stock.id === id);
}

export function createStock(data) {
  const stock = {
    id: crypto.randomUUID(),
    ticker: data.ticker.toUpperCase().trim(),
    name: data.name.trim(),
    status: data.status || "watching",
    tags: data.tags || [],
    notes: data.notes || "",
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString()
  };
  write(STOCKS_KEY, [stock, ...listStocks()]);
  return stock;
}

export function updateStock(id, data) {
  const next = listStocks().map((stock) => stock.id === id ? { ...stock, ...data, updated_date: new Date().toISOString() } : stock);
  write(STOCKS_KEY, next);
}

export function deleteStock(id) {
  write(STOCKS_KEY, listStocks().filter((stock) => stock.id !== id));
  write(PREDICTIONS_KEY, listPredictions().filter((item) => item.stock_id !== id));
  write(TRADES_KEY, listTrades().filter((item) => item.stock_id !== id));
  write(RESEARCH_KEY, listResearchEntries().filter((item) => item.stock_id !== id));
}

export function listPredictions(stockId = null) {
  const items = sortByDate(read(PREDICTIONS_KEY, seedPredictions));
  return stockId ? items.filter((item) => item.stock_id === stockId) : items;
}

export function createPrediction(data) {
  const prediction = {
    id: crypto.randomUUID(),
    ...data,
    target_price: Number(data.target_price),
    status: data.status || "pending",
    created_date: new Date().toISOString()
  };
  write(PREDICTIONS_KEY, [prediction, ...listPredictions()]);
  return prediction;
}

export function updatePrediction(id, data) {
  write(PREDICTIONS_KEY, listPredictions().map((item) => item.id === id ? { ...item, ...data, actual_price: data.actual_price ? Number(data.actual_price) : item.actual_price } : item));
}

export function listTrades(stockId = null) {
  const items = sortByDate(read(TRADES_KEY, seedTrades));
  return stockId ? items.filter((item) => item.stock_id === stockId) : items;
}

export function createTrade(data) {
  const trade = {
    id: crypto.randomUUID(),
    ...data,
    investment_amount: Number(data.investment_amount),
    entry_price: Number(data.entry_price),
    current_value: Number(data.current_value || data.investment_amount),
    profit_loss: Number(data.profit_loss || 0),
    profit_loss_percent: Number(data.profit_loss_percent || 0),
    status: data.status || "open",
    created_date: new Date().toISOString()
  };
  write(TRADES_KEY, [trade, ...listTrades()]);
  return trade;
}

export function updateTrade(id, data) {
  write(TRADES_KEY, listTrades().map((item) => item.id === id ? { ...item, ...data } : item));
}

export function listResearchEntries(stockId = null) {
  const items = sortByDate(read(RESEARCH_KEY, seedResearch));
  return stockId ? items.filter((item) => item.stock_id === stockId) : items;
}

export function createResearchEntry(data) {
  const entry = {
    id: crypto.randomUUID(),
    ...data,
    created_date: new Date().toISOString()
  };
  write(RESEARCH_KEY, [entry, ...listResearchEntries()]);
  return entry;
}

export function generateLocalResearch(stock) {
  return createResearchEntry({
    stock_id: stock.id,
    summary: `${stock.ticker} research brief: clarify the thesis, compare it against broad-market alternatives, and avoid acting from hype alone.`,
    risks: "Position sizing, valuation, earnings surprises, macro drawdowns, and concentration risk.",
    opportunities: "Catalysts, trend strength, improving fundamentals, and a favorable risk/reward setup if confirmed by your own research.",
    created_date: new Date().toISOString()
  });
}

export function financeStats() {
  const trades = listTrades();
  const predictions = listPredictions();
  const openTrades = trades.filter((trade) => trade.status === "open");
  const closedTrades = trades.filter((trade) => trade.status === "win" || trade.status === "loss");
  const totalPL = trades.reduce((sum, trade) => sum + Number(trade.profit_loss || 0), 0);
  const hit = predictions.filter((prediction) => prediction.status === "hit").length;
  const missed = predictions.filter((prediction) => prediction.status === "missed").length;

  return {
    stocks: listStocks().length,
    openTrades: openTrades.length,
    totalPL,
    predictionAccuracy: hit + missed ? Math.round((hit / (hit + missed)) * 100) : null,
    closedTrades: closedTrades.length
  };
}
