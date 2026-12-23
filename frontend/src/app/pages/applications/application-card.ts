import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApplicationSummary } from '../../core/models';
import { stageIndex, stateOf } from '../../core/stages';
import { Emblem } from '../../shared/emblem';
import { StageTag } from '../../shared/stage-tag';

/**
 * Postulación como tarjeta coleccionable. Cuanto más avanzada, más cromo: de papel blanco
 * (en la mira) a tarjeta prisma completa (contratado). Las descartadas se ven apagadas.
 */
@Component({
  selector: 'bw-application-card',
  imports: [RouterLink, Emblem, StageTag],
  template: `
    <a
      [routerLink]="['/postulaciones', application().id]"
      [attr.data-stage]="state()"
      [attr.data-tier]="tier()"
      [class.discarded]="discarded()"
      (pointermove)="tilt($event)"
      (pointerleave)="settle()"
    >
      <span class="art">
        <span class="rays"></span>
        <span class="foil"></span>
        <bw-emblem [icon]="application().status" [cracked]="discarded()" [size]="104" />
      </span>
      <span class="info">
        <strong>{{ application().company }}</strong>
        <span class="position">{{ application().position }}</span>
        <bw-stage-tag [state]="state()" />
      </span>
      <span class="glare"></span>
    </a>
  `,
  styleUrl: './application-card.css',
})
export class ApplicationCard {
  readonly application = input.required<ApplicationSummary>();
  protected readonly state = computed(() => stateOf(this.application()));
  protected readonly discarded = computed(() => this.application().discardedOn !== null);
  protected readonly tier = computed(() =>
    this.discarded() ? null : stageIndex(this.application().status),
  );

  private readonly style = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.style;

  /** Inclina la tarjeta hacia el puntero y mueve el brillo con él. */
  protected tilt(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || this.discarded()) {
      return;
    }
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    this.style.setProperty('--x', `${x * 100}%`);
    this.style.setProperty('--y', `${y * 100}%`);
    this.style.setProperty('--turn-x', `${(0.5 - y) * 12}deg`);
    this.style.setProperty('--turn-y', `${(x - 0.5) * 14}deg`);
  }

  protected settle(): void {
    for (const property of ['--x', '--y', '--turn-x', '--turn-y']) {
      this.style.removeProperty(property);
    }
  }
}
