import { useEffect, useState } from "react";
import { getInboxDigests, getInboxSettings } from "../data/inboxStore.js";

export default function useInboxData() {
  const [snapshot, setSnapshot] = useState(() => ({
    digests: getInboxDigests(),
    settings: getInboxSettings()
  }));

  useEffect(() => {
    const sync = () => setSnapshot({
      digests: getInboxDigests(),
      settings: getInboxSettings()
    });
    window.addEventListener("be:inbox", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("be:inbox", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return snapshot;
}
