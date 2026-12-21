import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';
import {api} from '@controleonline/ui-common/src/api';
import {REFRESH_MS, parseStatusPayload} from '../../utils/status';

// The page only ever talks to our API (screen -> API -> C3PO); the API caches and filters by role.
const STATUS_URI = '/monitor/status';

const isVisible = () => {
  if (typeof document !== 'undefined' && document.visibilityState) {
    return document.visibilityState === 'visible';
  }
  return AppState.currentState === 'active';
};

// Subscribes to "page became visible" on web (visibilitychange) and native (AppState).
const onVisible = callback => {
  if (typeof document !== 'undefined' && document.addEventListener) {
    const handler = () => document.visibilityState === 'visible' && callback();
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }
  const subscription = AppState.addEventListener('change', next => next === 'active' && callback());
  return () => subscription?.remove?.();
};

// state: loading | ready | error. A failed refresh keeps the last reading (refreshFailed) instead of
// replacing it with an error or with "all good".
export default function useMonitorStatus() {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');
  const [refreshFailed, setRefreshFailed] = useState(false);
  const alive = useRef(true);
  const hasData = useRef(false);

  const load = useCallback(async () => {
    try {
      const body = await api.fetch(STATUS_URI);
      const parsed = parseStatusPayload(body?.response !== undefined ? body.response : body);
      if (!alive.current) return;
      if (!parsed) throw new Error('invalid status payload');
      hasData.current = true;
      setData(parsed);
      setRefreshFailed(false);
      setState('ready');
    } catch (e) {
      if (!alive.current) return;
      setRefreshFailed(hasData.current);
      setState(hasData.current ? 'ready' : 'error');
    }
  }, []);

  const retry = useCallback(() => {
    if (!hasData.current) setState('loading');
    return load();
  }, [load]);

  useEffect(() => {
    alive.current = true;
    load();
    // Refresh every minute only while the page is visible; catch up as soon as it becomes visible again.
    const timer = setInterval(() => isVisible() && load(), REFRESH_MS);
    const unsubscribe = onVisible(load);
    return () => {
      alive.current = false;
      clearInterval(timer);
      unsubscribe();
    };
  }, [load]);

  return {data, state, refreshFailed, reload: retry};
}
