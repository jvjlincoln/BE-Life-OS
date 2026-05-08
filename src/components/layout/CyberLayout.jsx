import { Outlet } from "react-router-dom";
import CyberSidebar from "./CyberSidebar.jsx";
import ReminderEngine from "../system/ReminderEngine.jsx";

export default function CyberLayout() {
  return (
    <div className="app-shell cyber-grid">
      <div className="scan-line" />
      <ReminderEngine />
      <CyberSidebar />
      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}
