import { CommonModule } from '@angular/common';
import {
  Component, ElementRef, OnInit, OnDestroy, AfterViewInit, ViewChild, HostListener
} from '@angular/core';

@Component({
  selector: 'app-lego-escape',
  standalone: true,
  templateUrl: './lego-escape.component.html',
  styleUrls: ['./lego-escape.component.scss'],
  imports: [CommonModule],
})
export class LegoEscapeComponent implements AfterViewInit, OnDestroy {

  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  /* ── constants ── */
  private readonly W = 600;
  private readonly H = 600;
  private readonly TILE = 40;
  private readonly COLS = 15;
  private readonly ROWS = 15;

  private readonly MAP: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1],
    [1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    [1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  /* ── state ── */
  private ctx!: CanvasRenderingContext2D;
  private keys: Record<string, boolean> = {};
  private player = { x: 60, y: 60, size: 18, speed: 2.4, dir: 0 };
  private particles: any[] = [];
  private bobPhase = 0;
  private rafId = 0;
  private lastTime = 0;
  private timerInterval: any;

  timeLeft = 60;
  exitOpen = true;
  gameActive = false;
  gameOver = false;
  won = false;
  overlayVisible = true;
  overlayType: 'start' | 'win' | 'lose' = 'start';

  get timerUrgent() { return this.timeLeft <= 10; }

  /* ── lifecycle ── */
  ngAfterViewInit() {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.loop(0);
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.rafId);
    clearInterval(this.timerInterval);
  }

  /* ── input ── */
  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent) {
    this.keys[e.key] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent) { this.keys[e.key] = false; }

  /* ── public actions ── */
  startGame() {
    this.player = { x: 60, y: 60, size: 18, speed: 2.4, dir: 0 };
    this.timeLeft = 60;
    this.gameOver = false;
    this.won = false;
    this.exitOpen = true;
    this.particles = [];
    this.bobPhase = 0;
    this.overlayVisible = false;
    this.gameActive = true;
    clearInterval(this.timerInterval);
    this.startTimer();
  }

  /* ── timer ── */
  private startTimer() {
    this.timerInterval = setInterval(() => {
      if (!this.gameActive || this.gameOver) return;
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.exitOpen = false;
        this.endGame(false);
      }
    }, 1000);
  }

  private endGame(win: boolean) {
    this.gameActive = false;
    this.gameOver = true;
    this.won = win;
    clearInterval(this.timerInterval);
    this.overlayType = win ? 'win' : 'lose';
    this.overlayVisible = true;
  }

  /* ── collision ── */
  private tileAt(px: number, py: number): number {
    const col = Math.floor(px / this.TILE);
    const row = Math.floor(py / this.TILE);
    if (row < 0 || row >= this.ROWS || col < 0 || col >= this.COLS) return 1;
    return this.MAP[row][col];
  }

  private canMove(nx: number, ny: number): boolean {
    const half = this.player.size / 2 - 2;
    const corners: [number, number][] = [
      [nx - half, ny - half], [nx + half, ny - half],
      [nx - half, ny + half], [nx + half, ny + half],
    ];
    for (const [cx, cy] of corners) {
      const t = this.tileAt(cx, cy);
      if (t === 1) return false;
      if (t === 2 && !this.exitOpen) return false;
    }
    return true;
  }

  private checkExit(): boolean {
    const col = Math.floor(this.player.x / this.TILE);
    const row = Math.floor(this.player.y / this.TILE);
    return !!(this.MAP[row]?.[col] === 2 && this.exitOpen);
  }

  /* ── update ── */
  private update() {
    if (!this.gameActive || this.gameOver) return;

    let dx = 0, dy = 0;
    const k = this.keys;
    if (k['ArrowUp'] || k['w'] || k['W']) dy -= 1;
    if (k['ArrowDown'] || k['s'] || k['S']) dy += 1;
    if (k['ArrowLeft'] || k['a'] || k['A']) dx -= 1;
    if (k['ArrowRight'] || k['d'] || k['D']) dx += 1;

    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      dx = (dx / len) * this.player.speed;
      dy = (dy / len) * this.player.speed;

      if (this.canMove(this.player.x + dx, this.player.y)) this.player.x += dx;
      if (this.canMove(this.player.x, this.player.y + dy)) this.player.y += dy;

      this.bobPhase += 0.18;
      if (Math.random() < 0.08)
        this.spawnParticle(
          this.player.x + (Math.random() - .5) * 6,
          this.player.y + (Math.random() - .5) * 6,
          '#f5c51833'
        );
    }

    this.particles = this.particles.filter(p => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vx *= 0.92; p.vy *= 0.92; p.life -= p.decay;
    }

    if (this.checkExit()) this.endGame(true);
  }

  private spawnParticle(x: number, y: number, color: string) {
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1 + Math.random() * 2.5;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 1, decay: 0.03 + Math.random() * 0.03, r: 2 + Math.random() * 3, color
      });
    }
  }

  /* ── render ── */
  private loop = (ts: number) => {
    this.lastTime = ts;
    const c = this.ctx;
    c.clearRect(0, 0, this.W, this.H);
    this.drawFloor(c);
    this.drawParticles(c);
    this.drawPlayer(c);
    this.drawVignette(c);
    this.update();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private drawFloor(c: CanvasRenderingContext2D) {
    const T = this.TILE;
    for (let r = 0; r < this.ROWS; r++) {
      for (let col = 0; col < this.COLS; col++) {
        const tile = this.MAP[r][col];
        const px = col * T, py = r * T;

        if (tile === 1) {
          const g = c.createLinearGradient(px, py, px + T, py + T);
          g.addColorStop(0, '#3d4f63'); g.addColorStop(1, '#1e2c3a');
          c.fillStyle = g; c.fillRect(px, py, T, T);
          c.fillStyle = 'rgba(255,255,255,0.08)';
          c.fillRect(px, py, T, 3); c.fillRect(px, py, 3, T);
          c.fillStyle = 'rgba(0,0,0,0.3)';
          c.fillRect(px + T - 3, py, 3, T); c.fillRect(px, py + T - 3, T, 3);
          c.fillStyle = 'rgba(255,255,255,0.12)';
          c.beginPath(); c.arc(px + T / 2, py + T / 2, 5, 0, Math.PI * 2); c.fill();

        } else if (tile === 0) {
          c.fillStyle = (r + col) % 2 === 0 ? '#2e4057' : '#273647';
          c.fillRect(px, py, T, T);
          c.strokeStyle = 'rgba(255,255,255,0.03)'; c.lineWidth = 1;
          c.strokeRect(px, py, T, T);
          c.globalAlpha = 0.05; c.fillStyle = '#fff';
          c.beginPath(); c.arc(px + T / 2, py + T / 2, 3.5, 0, Math.PI * 2); c.fill();
          c.globalAlpha = 1;

        } else if (tile === 2) {
          const open = this.exitOpen;
          const pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.004);
          c.fillStyle = open
            ? `rgba(0,${Math.floor(180 + 75 * pulse)},${Math.floor(100 + 36 * pulse)},0.35)`
            : `rgba(${Math.floor(180 + 43 * pulse)},0,0,0.35)`;
          c.fillRect(px, py, T, T);

          c.save(); c.translate(px + T / 2, py + T / 2);
          c.strokeStyle = open ? '#00ff88' : '#e3000b';
          c.lineWidth = 3; c.globalAlpha = 0.7 + 0.3 * pulse;
          c.beginPath(); c.moveTo(-8, 0); c.lineTo(10, 0);
          c.lineTo(5, -6); c.moveTo(10, 0); c.lineTo(5, 6); c.stroke();
          c.restore();

          c.font = 'bold 6px monospace'; c.textAlign = 'center';
          c.fillStyle = open ? '#00ff88' : '#ff4444'; c.globalAlpha = 0.9;
          c.fillText(open ? 'EXIT' : 'CLOSED', px + T / 2, py + T - 5);
          c.globalAlpha = 1;
          c.strokeStyle = open ? '#00ff88' : '#e3000b'; c.lineWidth = 2;
          c.globalAlpha = 0.5 + 0.5 * pulse;
          c.strokeRect(px + 1, py + 1, T - 2, T - 2);
          c.globalAlpha = 1;
        }
      }
    }
  }

  private drawPlayer(c: CanvasRenderingContext2D) {
    const px = this.player.x, py = this.player.y;
    const bob = Math.sin(this.bobPhase) * 1.5;

    c.save(); c.translate(px, py + bob);

    // Shadow
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#000';
    c.beginPath(); c.ellipse(0, 7, 10, 4, 0, 0, Math.PI * 2); c.fill(); c.restore();

    // Body
    const bW = 14, bH = 11;
    const bg = c.createLinearGradient(-bW / 2, -bH / 2, bW / 2, bH / 2);
    bg.addColorStop(0, '#e3000b'); bg.addColorStop(1, '#a50008');
    c.fillStyle = bg;
    (c as any).roundRect?.(-bW / 2, -bH / 2, bW, bH, 3) || c.rect(-bW / 2, -bH / 2, bW, bH);
    c.beginPath(); c.roundRect(-bW / 2, -bH / 2, bW, bH, 3); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1; c.stroke();

    c.fillStyle = 'rgba(255,255,255,0.18)';
    c.beginPath(); c.arc(0, -1, 3, 0, Math.PI * 2); c.fill();

    // Arms
    const arm = '#f5c518';
    c.fillStyle = arm; c.beginPath(); c.roundRect(-bW / 2 - 5, -4, 5, 8, 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.8; c.stroke();
    c.fillStyle = arm; c.beginPath(); c.roundRect(bW / 2, -4, 5, 8, 2); c.fill(); c.stroke();

    // Legs
    c.fillStyle = '#1a237e';
    c.beginPath(); c.roundRect(-bW / 2, bH / 2, 6, 7, 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 0.8; c.stroke();
    c.fillStyle = '#1a237e';
    c.beginPath(); c.roundRect(bW / 2 - 6, bH / 2, 6, 7, 2); c.fill(); c.stroke();

    // Feet
    c.fillStyle = '#111';
    c.beginPath(); c.roundRect(-bW / 2, bH / 2 + 6, 6, 4, 1); c.fill();
    c.beginPath(); c.roundRect(bW / 2 - 6, bH / 2 + 6, 6, 4, 1); c.fill();

    // Head
    const hR = 8, hY = -bH / 2 - hR + 1;
    const hg = c.createRadialGradient(-2, hY - 2, 1, 0, hY, hR);
    hg.addColorStop(0, '#ffe680'); hg.addColorStop(1, '#f5c518');
    c.fillStyle = hg; c.beginPath(); c.arc(0, hY, hR, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1; c.stroke();

    c.fillStyle = '#000';
    c.beginPath(); c.arc(-2.5, hY, 1.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(2.5, hY, 1.2, 0, Math.PI * 2); c.fill();

    c.strokeStyle = '#000'; c.lineWidth = 1;
    c.beginPath(); c.arc(0, hY, 3.5, 0.1, Math.PI - 0.1); c.stroke();

    c.fillStyle = '#2c1810';
    c.beginPath(); c.arc(0, hY, hR - 1, Math.PI, Math.PI * 2); c.fill();

    c.restore();
  }

  private drawParticles(c: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      c.save(); c.globalAlpha = p.life;
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }

  private drawVignette(c: CanvasRenderingContext2D) {
    const g = c.createRadialGradient(this.W / 2, this.H / 2, this.W * 0.3, this.W / 2, this.H / 2, this.W * 0.75);
    g.addColorStop(0, 'transparent'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    c.fillStyle = g; c.fillRect(0, 0, this.W, this.H);
  }
}
