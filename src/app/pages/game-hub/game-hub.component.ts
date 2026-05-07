import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GamesRegistryService } from '../../services/games-registry.service';
import { AvailableCountPipe } from '../../models/available-count.pipe';
import { GameMeta } from '../../models/game.model';

@Component({
  selector: 'app-game-hub',
  standalone: true,
  imports: [CommonModule, AvailableCountPipe],
  templateUrl: './game-hub.component.html',
  styleUrls: ['./game-hub.component.scss'],
})
export class GameHubComponent implements OnInit {
  games: GameMeta[] = [];
  hoveredId: string | null = null;

  constructor(
    private registry: GamesRegistryService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.games = this.registry.getAll();
  }

  launch(game: GameMeta) {
    if (!game.available) return;
    this.router.navigate([game.route]);
  }

  trackById(_: number, g: GameMeta) { return g.id; }
}
