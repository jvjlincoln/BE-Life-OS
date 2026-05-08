import { useEffect, useState } from "react";
import { listPredictions, listResearchEntries, listStocks, listTrades } from "../data/financeStore.js";

export default function useFinanceData() {
  const [snapshot, setSnapshot] = useState(() => ({
    stocks: listStocks(),
    predictions: listPredictions(),
    trades: listTrades(),
    research: listResearchEntries()
  }));

  useEffect(() => {
    const sync = () => setSnapshot({
      stocks: listStocks(),
      predictions: listPredictions(),
      trades: listTrades(),
      research: listResearchEntries()
    });
    window.addEventListener("be:finance", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("be:finance", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return snapshot;
}
