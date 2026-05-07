import { Injectable } from '@angular/core';
import { GameMeta } from '../models/game.model';

@Injectable({ providedIn: 'root' })
export class GamesRegistryService {

  /**
   * ╔══════════════════════════════════════════════════════════════╗
   * ║  ADD NEW GAMES HERE — just append an object to this array   ║
   * ╚══════════════════════════════════════════════════════════════╝
   *
   * Fields:
   *  id           – unique slug used in the route  /games/:id
   *  title        – display name on the hub card
   *  subtitle     – short tagline
   *  description  – one-liner shown on hover
   *  tags         – genre / mechanic keywords
   *  badge        – optional ribbon text ("NEW", "HOT", "BETA")
   *  badgeColor   – badge background color (hex)
   *  thumbnail    – big emoji that decorates the card
   *  accentColor  – card glow / highlight color (hex)
   *  route        – Angular route path  (must match app.routes.ts)
   *  available    – false → shows "COMING SOON" instead of launching
   */
  readonly games: GameMeta[] = [
    {
      id: 'lego-escape',
      title: 'LEGO Escape Room',
      subtitle: 'Top-down maze thriller',
      description: 'Navigate a top-down LEGO maze and reach the exit before the door slams shut!',
      tags: ['Maze', 'Top-Down', 'LEGO', 'Timed'],
      badge: 'HOT',
      badgeColor: '#e3000b',
      thumbnail: '🧱',
      accentColor: '#f5c518',
      route: '/games/lego-escape',
      available: true,
    },
    {
      id: 'snake',
      title: 'Snake Royale',
      subtitle: 'Classic redefined',
      description: 'Eat, grow, and survive — the neon snake is back with a twist.',
      tags: ['Snake', 'Arcade', 'Neon'],
      badge: 'SOON',
      badgeColor: '#00d4ff',
      thumbnail: '🐍',
      accentColor: '#00d4ff',
      route: '/games/snake',
      available: false,
    },
    {
      id: 'breakout',
      title: 'Breakout X',
      subtitle: 'Smash every brick',
      description: 'Paddle + ball + bricks = endless satisfying destruction.',
      tags: ['Breakout', 'Arcade', 'Physics'],
      badge: 'SOON',
      badgeColor: '#ff6b35',
      thumbnail: '🧱',
      accentColor: '#ff6b35',
      route: '/games/breakout',
      available: false,
    },
    // ── Paste your next game object below this line ──────────────
  ];

  getAll(): GameMeta[] {
    return this.games;
  }

  getById(id: string): GameMeta | undefined {
    return this.games.find(g => g.id === id);
  }
}
