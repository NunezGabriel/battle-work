import { Component, computed, input } from '@angular/core';
import { StateKey, stateLabel } from '../core/stages';
import { Emblem } from './emblem';

/** Etiqueta con el estado de una postulación: su fase o "Descartada". */
@Component({
  selector: 'bw-stage-tag',
  imports: [Emblem],
  template: `<bw-emblem [icon]="state()" [size]="20" />{{ label() }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.25rem 0.7rem 0.25rem 0.35rem;
      border-radius: 999px;
      background: color-mix(in oklab, var(--s-light) 48%, white);
      color: var(--s-dark);
      font-weight: 650;
      font-size: 0.82rem;
      line-height: 1.3;
      white-space: nowrap;
    }
  `,
  host: { '[attr.data-stage]': 'state()' },
})
export class StageTag {
  readonly state = input.required<StateKey>();
  protected readonly label = computed(() => stateLabel(this.state()));
}
