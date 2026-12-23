import { HttpInterceptorFn } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';

/** Espera antes de avisar: una respuesta normal llega mucho antes. */
const SLOW_AFTER_MS = 3000;

@Injectable({ providedIn: 'root' })
export class SlowRequests {
  private readonly count = signal(0);

  /** Hay al menos una llamada que ya demoró más de lo normal. */
  readonly waiting = computed(() => this.count() > 0);

  /** Empieza a contar el tiempo de una llamada; devuelve la función que la da por terminada. */
  track(): () => void {
    let slow = false;
    const timer = setTimeout(() => {
      slow = true;
      this.count.update((n) => n + 1);
    }, SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      if (slow) {
        this.count.update((n) => n - 1);
      }
    };
  }
}

/** En el plan gratis de Render el backend se duerme y tarda en volver: hay que avisarlo. */
export const slowRequestInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(finalize(inject(SlowRequests).track()));
