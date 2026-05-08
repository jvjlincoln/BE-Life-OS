import { useEffect, useState } from "react";
import { getEvents } from "../data/scheduleStore.js";

export default function useScheduleData() {
  const [events, setEvents] = useState(() => getEvents());

  useEffect(() => {
    const sync = () => setEvents(getEvents());
    window.addEventListener("be:schedule", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("be:schedule", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return events;
}
