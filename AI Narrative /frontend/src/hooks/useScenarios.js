import { useCallback, useEffect, useState } from 'react';
import { getJson } from '../lib/api';

// Published scenarios with full public view (art, cast) and a saved-run count.
// status: 'loading' | 'ready' | 'offline'
export function useScenarios() {
  const [state, setState] = useState({ status: 'loading', scenarios: [] });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => { setState((s) => ({ ...s, status: 'loading' })); setAttempt((n) => n + 1); }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    (async () => {
      try {
        const list = await getJson('/api/scenarios', signal);
        const full = await Promise.all(
          (list.scenarios ?? []).map(async (sc) => {
            const [detail, runs] = await Promise.all([
              getJson(`/api/scenarios/${encodeURIComponent(sc.id)}`, signal).catch(() => null),
              getJson(`/api/runs?scenario=${encodeURIComponent(sc.id)}&limit=100`, signal).catch(() => null),
            ]);
            const saved = runs?.runs ?? [];
            return {
              ...sc,
              ...(detail ?? {}),
              runCount: runs?.total ?? saved.length,
              completedRuns: saved.filter((r) => r.complete),
              languages: [...new Set(saved.map((r) => r.language))],
            };
          }),
        );
        setState({ status: 'ready', scenarios: full, defaultId: list.default });
      } catch (e) {
        if (e?.name !== 'AbortError') setState({ status: 'offline', scenarios: [] });
      }
    })();
    return () => controller.abort();
  }, [attempt]);

  // While offline, quietly try again so the page recovers by itself.
  useEffect(() => {
    if (state.status !== 'offline') return undefined;
    const t = setTimeout(() => setAttempt((n) => n + 1), 8000);
    return () => clearTimeout(t);
  }, [state.status, attempt]);

  return { ...state, retry };
}
