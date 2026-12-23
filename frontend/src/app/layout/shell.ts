import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Emblem, EmblemIcon } from '../shared/emblem';

@Component({
  selector: 'bw-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Emblem],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  protected readonly auth = inject(Auth);

  protected readonly links: { path: string; label: string; icon: EmblemIcon }[] = [
    { path: '/postulaciones', label: 'Mis postulaciones', icon: 'CARDS' },
    { path: '/perfil', label: 'Mi perfil', icon: 'PROFILE' },
    { path: '/metricas', label: 'Métricas', icon: 'METRICS' },
  ];

  constructor() {
    // Al recargar la página solo queda el token: hay que volver a pedir de quién es.
    if (!this.auth.user()) {
      inject(Api)
        .profile()
        .subscribe({ next: (user) => this.auth.user.set(user), error: () => undefined });
    }
  }
}
