import { useSyncExternalStore } from 'react';
import { STAMPS } from './mock';

const KEY = 'humanity2046.passport';
interface State { name: string; earned: string[]; }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<State>;
      return { name: d.name ?? '', earned: Array.isArray(d.earned) ? d.earned : [] };
    }
  } catch { /* storage unavailable: keep in memory */ }
  return { name: '', earned: [] };
}

let state = load();
const subs = new Set<() => void>();

function set(next: State): void {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  subs.forEach(f => f());
}

/** Visitor passport kept in localStorage. Extension point: sync with a backend account. */
export const passport = {
  stamp(id: string): void {
    if (state.earned.includes(id) || !STAMPS.some(s => s.id === id)) return;
    set({ ...state, earned: [...state.earned, id] });
  },
  setName: (name: string) => set({ ...state, name: name.trim().slice(0, 40) }),
  reset: () => set({ ...state, earned: [] })
};

export function usePassport() {
  const s = useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => state);
  return {
    ...s,
    definitions: STAMPS,
    has: (id: string) => s.earned.includes(id),
    progress: Math.round((s.earned.length / STAMPS.length) * 100)
  };
}
