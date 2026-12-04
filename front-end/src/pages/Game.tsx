import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { passport } from '@/core/passport';
import { useTheme } from '@/core/theme';
import { PageHeader } from '@/components/PageHeader';
import { StampEarned } from '@/components/StampEarned';

type Status = 'ready' | 'playing' | 'won' | 'lost';

const W = 480, H = 320, COLS = 8, ROWS = 5, BW = 50, BH = 16, GAP = 6, TOP = 36;
const LEFT = (W - (COLS * BW + (COLS - 1) * GAP)) / 2;
const PW = 76, PH = 10, PY = H - 22, R = 6, SPEED = 4;

interface Palette { bg: string; ink: string; ball: string; bricks: string[]; }

/** Mutable game state lives in a ref so the 60 fps loop never triggers React renders. */
interface Game {
  bricks: boolean[]; px: number; bx: number; by: number; dx: number; dy: number;
  left: boolean; right: boolean; status: Status; score: number; lives: number;
}

const fresh = (): Game => ({
  bricks: Array(COLS * ROWS).fill(true), px: (W - PW) / 2, bx: W / 2, by: PY - R, dx: 0, dy: 0,
  left: false, right: false, status: 'ready', score: 0, lives: 3
});

/** Basic brick breaker. Extension points: levels, power-ups, backend leaderboard. */
export default function Game() {
  const cv = useRef<HTMLCanvasElement>(null);
  const g = useRef<Game>(fresh());
  const pal = useRef<Palette>({ bg: '#0b1126', ink: '#eaf0ff', ball: '#ffb454', bricks: ['#ffb454', '#7ee8d0', '#8aa4ff', '#ff8a98', '#c4a8ff'] });
  const [ui, setUi] = useState({ score: 0, lives: 3, status: 'ready' as Status });
  const theme = useTheme();

  const sync = useCallback(() => { const s = g.current; setUi({ score: s.score, lives: s.lives, status: s.status }); }, []);

  const start = useCallback(() => {
    if (g.current.status === 'won' || g.current.status === 'lost') { g.current = fresh(); }
    const s = g.current;
    if (s.status !== 'ready') { sync(); return; }
    s.dx = (Math.random() > 0.5 ? 1 : -1) * 2.5; s.dy = -SPEED; s.status = 'playing';
    sync();
  }, [sync]);

  // Repaint with the active era's colours.
  useEffect(() => {
    const st = getComputedStyle(document.documentElement);
    const v = (n: string, d: string) => st.getPropertyValue(n).trim() || d;
    pal.current = {
      bg: v('--canvas', pal.current.bg), ink: v('--text', pal.current.ink), ball: v('--warm', pal.current.ball),
      bricks: ['--b1', '--b2', '--b3', '--b4', '--b5'].map((n, i) => v(n, pal.current.bricks[i]))
    };
  }, [theme]);

  useEffect(() => {
    const canvas = cv.current!;
    const c = canvas.getContext('2d')!;
    let raf = 0;

    const update = () => {
      const s = g.current;
      if (s.left) s.px = Math.max(0, s.px - 6);
      if (s.right) s.px = Math.min(W - PW, s.px + 6);
      if (s.status === 'ready') { s.bx = s.px + PW / 2; return; }
      if (s.status !== 'playing') return;

      s.bx += s.dx; s.by += s.dy;
      if (s.bx < R || s.bx > W - R) { s.dx = -s.dx; s.bx = Math.min(Math.max(s.bx, R), W - R); }
      if (s.by < R) { s.dy = Math.abs(s.dy); s.by = R; }

      if (s.dy > 0 && s.by + R >= PY && s.by + R <= PY + PH + s.dy && s.bx >= s.px && s.bx <= s.px + PW) {
        s.dy = -Math.abs(s.dy);
        s.dx = ((s.bx - (s.px + PW / 2)) / (PW / 2)) * 4;
      }

      for (let i = 0; i < s.bricks.length; i++) {
        if (!s.bricks[i]) continue;
        const x = LEFT + (i % COLS) * (BW + GAP), y = TOP + Math.floor(i / COLS) * (BH + GAP);
        if (s.bx + R > x && s.bx - R < x + BW && s.by + R > y && s.by - R < y + BH) {
          s.bricks[i] = false; s.dy = -s.dy; s.score += 10;
          if (s.bricks.every(b => !b)) { s.status = 'won'; passport.stamp('game'); }
          sync();
          break;
        }
      }

      if (s.by - R > H) {
        s.lives -= 1;
        s.status = s.lives <= 0 ? 'lost' : 'ready';
        s.bx = s.px + PW / 2; s.by = PY - R; s.dx = 0; s.dy = 0;
        sync();
      }
    };

    const draw = () => {
      const s = g.current, p = pal.current;
      c.clearRect(0, 0, W, H);
      c.fillStyle = p.bg; c.fillRect(0, 0, W, H);
      s.bricks.forEach((alive, i) => {
        if (!alive) return;
        c.fillStyle = p.bricks[Math.floor(i / COLS) % p.bricks.length];
        c.fillRect(LEFT + (i % COLS) * (BW + GAP), TOP + Math.floor(i / COLS) * (BH + GAP), BW, BH);
      });
      c.fillStyle = p.ink; c.fillRect(s.px, PY, PW, PH);
      c.beginPath(); c.arc(s.bx, s.by, R, 0, Math.PI * 2); c.fillStyle = p.ball; c.fill();
    };

    const loop = () => { update(); draw(); raf = requestAnimationFrame(loop); };
    loop();

    const onKey = (e: KeyboardEvent, down: boolean) => {
      if (e.key === 'ArrowLeft') { g.current.left = down; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { g.current.right = down; e.preventDefault(); }
      else if (e.key === ' ' && down && document.activeElement === canvas) { start(); e.preventDefault(); }
    };
    const kd = (e: KeyboardEvent) => onKey(e, true);
    const ku = (e: KeyboardEvent) => onKey(e, false);
    // Stop drawing while the tab is hidden.
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) loop(); };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    document.addEventListener('visibilitychange', vis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [start, sync]);

  const onPointer = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    g.current.px = Math.min(Math.max(x - PW / 2, 0), W - PW);
  };
  const hold = (dir: 'left' | 'right', down: boolean) => { g.current[dir] = down; };

  return (
    <div className="container">
      <PageHeader title="Brick breaker" lead="Clear every brick to earn the Brick master stamp." />
      <div className="hud row" aria-live="polite">
        <span className="badge">Score {ui.score}</span>
        <span className="badge">Lives {ui.lives}</span>
        <span className={`badge${ui.status === 'won' ? ' ok' : ui.status === 'lost' ? ' warn' : ''}`}>
          {{ ready: 'Ready', playing: 'Playing', won: 'You won', lost: 'Game over' }[ui.status]}
        </span>
      </div>
      <canvas ref={cv} width={W} height={H} tabIndex={0} role="img"
        aria-label="Brick breaker playfield. Move the paddle with the arrow keys or pointer. Press space or the Start button to launch the ball."
        onPointerMove={onPointer} onClick={start} />
      <div className="controls row">
        <button className="btn primary" type="button" onClick={start}>{ui.status === 'ready' ? 'Launch ball' : 'Play again'}</button>
        <button className="btn" type="button" aria-label="Move paddle left" onPointerDown={() => hold('left', true)} onPointerUp={() => hold('left', false)} onPointerLeave={() => hold('left', false)}>◀ Left</button>
        <button className="btn" type="button" aria-label="Move paddle right" onPointerDown={() => hold('right', true)} onPointerUp={() => hold('right', false)} onPointerLeave={() => hold('right', false)}>Right ▶</button>
      </div>
      <p className="muted">Keyboard: focus the playfield, use the left and right arrow keys, and press space to launch.</p>
      <StampEarned stampId="game" />
    </div>
  );
}
