import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@controleonline/ui-common/src/api";
import { REFRESH_MS, parseStatusPayload } from "../../utils/status";

// Loads the public endpoint now and every 60 s; keeps the last good reading when a refresh fails.
export default function useMonitorStatus() {
  const [data, setData] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | empty | error
  const alive = useRef(true);

  const load = useCallback(async () => {
    try {
      const result = await api.fetch("/monitor/status");
      const body = result && result.response !== undefined ? result.response : result;
      const parsed = parseStatusPayload(body);
      if (!alive.current) return;
      if (parsed) {
        setData(parsed);
        setState("ready");
      } else {
        setData(null);
        setState("empty");
      }
    } catch (e) {
      if (!alive.current) return;
      setState("error");
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      alive.current = false;
      clearInterval(timer);
    };
  }, [load]);

  return { data, state, reload: load };
}
