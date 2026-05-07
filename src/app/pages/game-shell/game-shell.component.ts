import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GamesRegistryService } from '../../services/games-registry.service';
import { GameMeta } from '../../models/game.model';
import { LegoEscapeComponent } from '../../games/lego-escape/lego-escape.component';
import { ComingSoonComponent } from '../../games/coming-soon/coming-soon.component';

@Component({
  selector: 'app-game-shell',
  standalone: true,
  imports: [CommonModule, LegoEscapeComponent, ComingSoonComponent],
  templateUrl: './game-shell.component.html',
  styleUrls: ['./game-shell.component.scss'],
})
export class GameShellComponent implements OnInit {
  game: GameMeta | undefined;
  gameId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private registry: GamesRegistryService,
  ) {}

  ngOnInit() {
    this.gameId = this.route.snapshot.paramMap.get('id') ?? '';
    this.game = this.registry.getById(this.gameId);
    if (!this.game) this.router.navigate(['/']);
  }

  goHome() { this.router.navigate(['/']); }
}
