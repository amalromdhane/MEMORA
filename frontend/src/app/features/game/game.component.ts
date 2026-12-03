import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { PassportService } from '@core/services/passport.service';
import { PageHeaderComponent } from '@shared/components/page-header.component';
import { StampEarnedComponent } from '@shared/components/stamp-earned.component';

type GameState = 'ready' | 'playing' | 'won' | 'lost';

const W = 480, H = 320, COLS = 8, ROWS = 5, BW = 50, BH = 16, GAP = 6, TOP = 36;
const LEFT = (W - (COLS * BW + (COLS - 1) * GAP)) / 2;
const PW = 76, PH = 10, PY = H - 22, R = 6, SPEED = 4;

/** Basic brick breaker. Extension points: levels, power-ups, backend leaderboard. */
@Component({
  selector: 'hm-game',
  standalone: true,
  imports: [PageHeaderComponent, StampEarnedComponent],
  templateUrl: './game.component.html',
  styleUrl: './game.component.scss'
})
export class GameComponent implements AfterViewInit, OnDestroy {
  @ViewChild('cv', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  private readonly zone = inject(NgZone);
  private readonly passport = inject(PassportService);

  readonly score = signal(0);
  readonly lives = signal(3);
  readonly state = signal<GameState>('ready');

  private ctx!: CanvasRenderingContext2D;
  private raf = 0;
  private bricks: boolean[] = [];
  private px = (W - PW) / 2;
  private bx = W / 2; private by = PY - R; private dx = 0; private dy = 0;
  private keys = { left: false, right: false };
  private readonly onKeyDown = (e: KeyboardEvent) => this.key(e, true);
  private readonly onKeyUp = (e: KeyboardEvent) => this.key(e, false);

  ngAfterViewInit(): void {
    this.ctx = this.canvas.nativeElement.getContext('2d')!;
    this.reset();
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.zone.runOutsideAngular(() => this.loop());
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  start(): void {
    if (this.state() === 'won' || this.state() === 'lost') this.reset();
    if (this.state() !== 'ready') return;
    this.dx = (Math.random() > 0.5 ? 1 : -1) * 2.5; this.dy = -SPEED;
    this.state.set('playing');
  }

  reset(): void {
    this.bricks = Array(COLS * ROWS).fill(true);
    this.score.set(0); this.lives.set(3);
    this.state.set('ready');
    this.resetBall();
  }

  onPointer(e: PointerEvent): void {
    const rect = this.canvas.nativeElement.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    this.px = Math.min(Math.max(x - PW / 2, 0), W - PW);
    if (this.state() === 'ready') this.bx = this.px + PW / 2;
  }

  hold(dir: 'left' | 'right', down: boolean): void { this.keys[dir] = down; }

  private key(e: KeyboardEvent, down: boolean): void {
    if (e.key === 'ArrowLeft') { this.keys.left = down; e.preventDefault(); }
    else if (e.key === 'ArrowRight') { this.keys.right = down; e.preventDefault(); }
    else if (e.key === ' ' && down && document.activeElement === this.canvas.nativeElement) { this.zone.run(() => this.start()); e.preventDefault(); }
  }

  private resetBall(): void {
    this.bx = this.px + PW / 2; this.by = PY - R; this.dx = 0; this.dy = 0;
  }

  private loop = (): void => {
    this.update();
    this.draw();
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(): void {
    if (this.keys.left) this.px = Math.max(0, this.px - 6);
    if (this.keys.right) this.px = Math.min(W - PW, this.px + 6);
    if (this.state() === 'ready') { this.bx = this.px + PW / 2; return; }
    if (this.state() !== 'playing') return;

    this.bx += this.dx; this.by += this.dy;
    if (this.bx < R || this.bx > W - R) { this.dx = -this.dx; this.bx = Math.min(Math.max(this.bx, R), W - R); }
    if (this.by < R) { this.dy = Math.abs(this.dy); this.by = R; }

    if (this.dy > 0 && this.by + R >= PY && this.by + R <= PY + PH + this.dy && this.bx >= this.px && this.bx <= this.px + PW) {
      this.dy = -Math.abs(this.dy);
      this.dx = ((this.bx - (this.px + PW / 2)) / (PW / 2)) * 4;
    }

    for (let i = 0; i < this.bricks.length; i++) {
      if (!this.bricks[i]) continue;
      const x = LEFT + (i % COLS) * (BW + GAP), y = TOP + Math.floor(i / COLS) * (BH + GAP);
      if (this.bx + R > x && this.bx - R < x + BW && this.by + R > y && this.by - R < y + BH) {
        this.bricks[i] = false; this.dy = -this.dy;
        this.zone.run(() => this.score.update(s => s + 10));
        if (this.bricks.every(b => !b)) this.zone.run(() => { this.state.set('won'); this.passport.stamp('game'); });
        break;
      }
    }

    if (this.by - R > H) {
      this.zone.run(() => {
        this.lives.update(l => l - 1);
        if (this.lives() <= 0) this.state.set('lost'); else this.state.set('ready');
      });
      this.resetBall();
    }
  }

  private draw(): void {
    const c = this.ctx;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#0f1730'; c.fillRect(0, 0, W, H);
    const colors = ['#ffb454', '#7ee8d0', '#8aa4ff', '#ff8a98', '#c4a8ff'];
    this.bricks.forEach((alive, i) => {
      if (!alive) return;
      c.fillStyle = colors[Math.floor(i / COLS) % colors.length];
      c.fillRect(LEFT + (i % COLS) * (BW + GAP), TOP + Math.floor(i / COLS) * (BH + GAP), BW, BH);
    });
    c.fillStyle = '#e9efff'; c.fillRect(this.px, PY, PW, PH);
    c.beginPath(); c.arc(this.bx, this.by, R, 0, Math.PI * 2); c.fillStyle = '#ffb454'; c.fill();
  }
}
