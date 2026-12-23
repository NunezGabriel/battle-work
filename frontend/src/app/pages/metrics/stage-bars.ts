import { Component, computed, input } from '@angular/core';
import { StageKey, stateLabel } from '../../core/stages';
import { Emblem } from '../../shared/emblem';

export interface StageBar {
  stage: StageKey;
  /** null cuando todavía no hay datos. */
  value: number | null;
  text: string;
  detail: string;
}

/** Barras horizontales, una por fase, con el detalle al apuntar o enfocar cada fila. */
@Component({
  selector: 'bw-stage-bars',
  imports: [Emblem],
  template: `
    <ul>
      @for (bar of bars(); track bar.stage) {
        <li tabindex="0">
          <bw-emblem [icon]="bar.stage" [size]="30" />
          <span class="label">{{ stateLabel(bar.stage) }}</span>
          <span class="plot">
            @if (bar.value) {
              <span class="bar" [style.--share]="bar.value / max()"></span>
            }
            <span class="value" [class.none]="bar.value === null">{{ bar.text }}</span>
          </span>
          <span class="tip">{{ bar.detail }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    ul {
      margin: 1rem 0 0;
      padding: 0;
      list-style: none;
    }
    li {
      position: relative;
      display: grid;
      grid-template-columns: 30px 9.5rem minmax(0, 1fr);
      align-items: center;
      gap: 0.6rem;
      min-height: 44px;
      border-radius: 10px;
    }
    .label {
      font-size: 0.94rem;
      line-height: 1.2;
    }
    .plot {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      height: 100%;
      border-left: 1px solid var(--line);
    }
    .bar {
      flex: none;
      /* El espacio reservado es para la cifra: asi la barra mas larga no se encoge. */
      width: calc((100% - 3.25rem) * var(--share));
      height: 18px;
      border-radius: 0 4px 4px 0;
      background: var(--doom);
      transition: background-color 0.15s;
    }
    li:hover .bar {
      background: var(--doom-deep);
    }
    .value {
      flex: none;
      padding-left: 0.1rem;
      font-weight: 650;
    }
    .bar + .value {
      padding-left: 0;
    }
    .value.none {
      padding-left: 0.5rem;
      color: var(--ink-soft);
      font-weight: 400;
      font-size: 0.9rem;
    }
    .tip {
      position: absolute;
      right: 0;
      bottom: calc(100% - 4px);
      z-index: 1;
      max-width: 280px;
      padding: 0.5rem 0.75rem;
      border-radius: 10px;
      background: var(--ink);
      color: #fff;
      font-size: 0.86rem;
      line-height: 1.35;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s;
    }
    li:is(:hover, :focus-visible) .tip {
      opacity: 1;
    }
    @media (max-width: 480px) {
      li {
        grid-template-columns: 30px 6.5rem minmax(0, 1fr);
      }
    }
  `,
})
export class StageBars {
  readonly bars = input.required<StageBar[]>();
  protected readonly max = computed(() => Math.max(1, ...this.bars().map((bar) => bar.value ?? 0)));
  protected readonly stateLabel = stateLabel;
}
