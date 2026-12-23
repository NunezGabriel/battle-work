import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SlowRequests } from './core/slow-request';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <div class="waking" role="status">
      @if (slow.waiting()) {
        <p>Despertando el servidor… puede tardar cerca de un minuto.</p>
      }
    </div>
  `,
  styles: `
    .waking {
      position: fixed;
      inset: auto 1rem 1.25rem;
      z-index: 50;
      display: grid;
      justify-items: center;
      pointer-events: none;
    }
    p {
      margin: 0;
      padding: 0.7rem 1.1rem;
      border-radius: 999px;
      background: var(--doom-deep);
      color: var(--paper);
      font-weight: 600;
      text-align: center;
      box-shadow: var(--shadow-2);
    }
  `,
})
export class App {
  protected readonly slow = inject(SlowRequests);
}
