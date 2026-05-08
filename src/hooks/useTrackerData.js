import { useEffect, useState } from "react";
import { getLogs, getMods } from "../data/store.js";

export default function useTrackerData() {
  const [snapshot, setSnapshot] = useState(() => ({ mods: getMods(), logs: getLogs() }));

  useEffect(() => {
    const sync = () => setSnapshot({ mods: getMods(), logs: getLogs() });
    window.addEventListener("be:data", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("be:data", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return snapshot;
}
