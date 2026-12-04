import type { MouseEvent } from 'react';
import { toggleTheme, useTheme } from '@/core/theme';

/** Era switch: 2026 and 2046 use different accents. */
export function ThemeToggle() {
  const dark = useTheme() === 'dark';
  const flip = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };
  return (
    <button type="button" className={`sw${dark ? ' on' : ''}`} role="switch" aria-label="2046 era" aria-checked={dark} onClick={flip}>
      <span className="knob" aria-hidden="true" />
      <span className="yr" aria-hidden="true">2026</span>
      <span className="yr" aria-hidden="true">2046</span>
    </button>
  );
}
