import { useState, useEffect, useCallback, useRef } from 'react';
import seed from '../data/steamSnapshot.json';
export type Recent = { appId: string; name: string; hoursTotal: number | null; hours2wk: number | null };
type Snapshot = { updatedAt: string; games: Recent[]; libraryHours: number | null };
const key = 'steam-public-v2';
function valid(s: any): s is Snapshot {
  const hours = (n: unknown) => n === null || (typeof n === 'number' && Number.isFinite(n) && n >= 0);
  return (
    s?.success === true &&
    Number.isFinite(Date.parse(s.updatedAt)) &&
    hours(s.libraryHours) &&
    Array.isArray(s.games) &&
    s.games.every(
      (g: Recent) =>
        g &&
        /^\d+$/.test(g.appId) &&
        typeof g.name === 'string' &&
        hours(g.hours2wk) &&
        hours(g.hoursTotal),
    )
  );
}
function cached(): Snapshot {
  try {
    const s = JSON.parse(localStorage.getItem(key) || 'null');
    if (valid(s) && s.updatedAt > seed.updatedAt) return s;
  } catch {}
  return seed;
}
export function useSteam() {
  const [data, set] = useState(cached);
  const [status, change] = useState<'loading' | 'private' | 'failed' | 'synced'>('loading');
  const active = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (active.current) return;
    const task = (active.current = new AbortController());
    change('loading');
    const timeout = setTimeout(() => task.abort(), 12000);
    try {
      const r = await fetch('/api/steam-sync', { signal: task.signal, cache: 'no-store' });
      if (active.current !== task) return;
      if (r.status === 403) {
        change('private');
        try {
          localStorage.removeItem(key);
        } catch {}
        return;
      }
      if (!r.ok) throw Error();
      const snapshot = await r.json();
      if (!valid(snapshot)) throw Error();
      if (active.current !== task) return;
      set(snapshot);
      change(Date.now() - Date.parse(snapshot.updatedAt) > 90 * 60 * 1000 ? 'failed' : 'synced');
      try {
        localStorage.setItem(key, JSON.stringify(snapshot));
      } catch {}
    } catch {
      if (active.current === task) change('failed');
    } finally {
      clearTimeout(timeout);
      if (active.current === task) active.current = null;
    }
  }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 600000);
    return () => {
      clearInterval(timer);
      active.current?.abort();
      active.current = null;
    };
  }, [refresh]);
  return { data, status, refresh };
}
