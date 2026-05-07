import { Routes } from '@angular/router';
import { GameHubComponent } from './pages/game-hub/game-hub.component';
import { GameShellComponent } from './pages/game-shell/game-shell.component';

export const routes: Routes = [
  { path: '', component: GameHubComponent },
  { path: 'games/:id', component: GameShellComponent },
  { path: '**', redirectTo: '' },
];
