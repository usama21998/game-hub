# 🎮 Game Hub — Angular

A modular Angular game launcher. Pick a game from the hub, play it, and come back for more.

---

## 🚀 Setup

```bash
npm install
ng serve
# open http://localhost:4200
```

---

## 📁 Project Structure

```
src/app/
├── models/
│   ├── game.model.ts            ← GameMeta interface
│   └── available-count.pipe.ts ← pipe for footer count
│
├── services/
│   └── games-registry.service.ts  ← ★ ADD NEW GAMES HERE ★
│
├── pages/
│   ├── game-hub/     ← Selection screen (cards grid)
│   └── game-shell/   ← Wrapper that hosts the chosen game
│
└── games/
    ├── lego-escape/  ← LEGO Escape Room game
    └── coming-soon/  ← Placeholder for unavailable games
```

---

## ➕ How to Add a New Game

### 1. Register it in the games registry

Open `src/app/services/games-registry.service.ts` and append an object to the `games` array:

```ts
{
  id: 'my-game',
  title: 'My Awesome Game',
  subtitle: 'Short tagline here',
  description: 'One-liner shown on the card.',
  tags: ['Action', 'Arcade'],
  badge: 'NEW',
  badgeColor: '#00ff88',
  thumbnail: '🎯',
  accentColor: '#00ff88',
  route: '/games/my-game',
  available: true,
}
```

### 2. Create the game component

```bash
ng generate component games/my-game --standalone
```

Build your game inside `my-game.component.ts/.html/.scss`.

### 3. Wire it into the shell

Open `src/app/pages/game-shell/game-shell.component.ts`:
- Import your component
- Add it to `imports: [...]`

Open `src/app/pages/game-shell/game-shell.component.html`:
```html
<app-my-game *ngIf="gameId === 'my-game'"></app-my-game>
```

That's it — the hub card, routing, and nav bar are all automatic.

---

## 🎮 Games

| ID           | Title            | Status    |
|--------------|------------------|-----------|
| lego-escape  | LEGO Escape Room | ✅ Live   |
| snake        | Snake Royale     | 🔒 Soon   |
| breakout     | Breakout X       | 🔒 Soon   |
