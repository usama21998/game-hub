import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameMeta } from '../../models/game.model';

@Component({
  selector: 'app-coming-soon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cs-wrap" [style.--accent]="game?.accentColor">
      <div class="cs-thumb">{{ game?.thumbnail }}</div>
      <h2 class="cs-title">{{ game?.title }}</h2>
      <p class="cs-sub">{{ game?.subtitle }}</p>
      <div class="cs-badge">🔒 COMING SOON</div>
      <p class="cs-hint">This game is under construction.<br>Check back later!</p>
    </div>
  `,
  styles: [`
    .cs-wrap {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 16px; min-height: 400px;
      padding: 60px; text-align: center;
    }
    .cs-thumb { font-size: 72px; filter: grayscale(1) opacity(0.4); }
    .cs-title {
      font-family: var(--font-display); font-weight: 700; font-size: 24px;
      color: var(--accent, #f5c518); letter-spacing: 4px; opacity: 0.5;
    }
    .cs-sub { font-family: var(--font-mono); font-size: 12px; color: var(--hub-muted); }
    .cs-badge {
      font-family: var(--font-pixel); font-size: 9px; letter-spacing: 2px;
      padding: 10px 20px; border: 1px solid var(--hub-border);
      color: var(--hub-muted); border-radius: 3px;
    }
    .cs-hint { font-family: var(--font-mono); font-size: 12px; color: var(--hub-muted); line-height: 1.7; }
  `],
})
export class ComingSoonComponent {
  @Input() game?: GameMeta;
}
