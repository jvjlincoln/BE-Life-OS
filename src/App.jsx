import { Route, Routes } from "react-router-dom";
import CyberLayout from "./components/layout/CyberLayout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import BodyMap from "./pages/BodyMap.jsx";
import Analytics from "./pages/Analytics.jsx";
import ModCreator from "./pages/ModCreator.jsx";
import ModDetail from "./pages/ModDetail.jsx";
import ModHub from "./pages/ModHub.jsx";
import ActivityPage from "./pages/ActivityPage.jsx";
import AiCoach from "./pages/AiCoach.jsx";
import Schedule from "./pages/Schedule.jsx";
import Finance from "./pages/Finance.jsx";
import FinanceDetail from "./pages/FinanceDetail.jsx";
import FinancePredictions from "./pages/FinancePredictions.jsx";
import FinanceTrades from "./pages/FinanceTrades.jsx";
import Inbox from "./pages/Inbox.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<CyberLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="body-map" element={<BodyMap />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="finance" element={<Finance />} />
        <Route path="finance/stock/:id" element={<FinanceDetail />} />
        <Route path="finance/predictions" element={<FinancePredictions />} />
        <Route path="finance/trades" element={<FinanceTrades />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="mod-creator" element={<ModCreator />} />
        <Route path="goal-creator" element={<ModCreator />} />
        <Route path="mod/:id" element={<ModDetail />} />
        <Route path="goal/:id" element={<ModDetail />} />
        <Route path="mod-hub" element={<ModHub />} />
        <Route path="goal-hub" element={<ModHub />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="ai-coach" element={<AiCoach />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
