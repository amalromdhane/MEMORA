import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'humanity2046.theme';
const root = document.documentElement;
const subs = new Set<() => void>();

let theme: Theme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
let explicit = false;
try { explicit = !!localStorage.getItem(KEY); } catch { /* storage unavailable */ }

function set(t: Theme): void {
  theme = t;
  root.setAttribute('data-theme', t);
  subs.forEach(f => f());
}

// Follow the system until the visitor picks an era.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!explicit) set(e.matches ? 'dark' : 'light');
});

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/** The light key selects 2026 and the dark key selects 2046. `origin` is where the circular reveal starts (the switch). */
export function toggleTheme(origin?: { x: number; y: number }): void {
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  explicit = true;
  try { localStorage.setItem(KEY, next); } catch { /* ignore */ }

  const doc = document as VTDocument;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || reduce) { set(next); return; }

  const x = origin?.x ?? window.innerWidth - 40, y = origin?.y ?? 30;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  doc.startViewTransition(() => set(next)).ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 750, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => { /* transition skipped */ });
}

export function useTheme(): Theme {
  return useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb); }; }, () => theme);
}
