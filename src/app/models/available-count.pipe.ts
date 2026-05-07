import { Pipe, PipeTransform } from '@angular/core';
import { GameMeta } from '../models/game.model';

@Pipe({ name: 'availableCount', standalone: true })
export class AvailableCountPipe implements PipeTransform {
  transform(games: GameMeta[]): number {
    return games.filter(g => g.available).length;
  }
}
