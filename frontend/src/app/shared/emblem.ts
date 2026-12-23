import { Component, computed, input } from '@angular/core';
import { DISCARDED, StateKey } from '../core/stages';

export type EmblemIcon = StateKey | 'LOGO' | 'CARDS' | 'PROFILE' | 'METRICS';

type Point = readonly [number, number];

/** Vértices de un pentágono regular con la punta arriba, dentro de un lienzo de 100 x 100. */
function pentagon(radius: number): Point[] {
  return [0, 1, 2, 3, 4].map((i) => {
    const angle = (i * 2 * Math.PI) / 5;
    return [50 + radius * Math.sin(angle), 53.5 - radius * Math.cos(angle)] as const;
  });
}

function points(list: readonly Point[]): string {
  return list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
}

const OUTER = pentagon(40);
const INNER = pentagon(33);

/** Caras del marco: cada una recibe luz distinta, y eso da el relieve de insignia. */
const BEVEL = [
  { fill: '#000', opacity: 0.08 },
  { fill: '#000', opacity: 0.26 },
  { fill: '#000', opacity: 0.34 },
  { fill: '#000', opacity: 0.12 },
  { fill: '#fff', opacity: 0.34 },
].map((light, i) => {
  const next = (i + 1) % 5;
  return { ...light, points: points([OUTER[i], OUTER[next], INNER[next], INNER[i]]) };
});

/** Grieta en zigzag, de arriba abajo, que parte el emblema de lo descartado. */
const CRACK: Point[] = [
  [51, 0],
  [51, 12],
  [43, 28],
  [56, 44],
  [43, 60],
  [55, 76],
  [49, 92],
  [49, 100],
];

const WHOLE = [{ side: 'whole', clip: null }];
const HALVES = [
  { side: 'left', clip: half(0) },
  { side: 'right', clip: half(100) },
];

/** Recorte de una mitad: la grieta cerrada contra el borde izquierdo (0) o derecho (100). */
function half(edge: 0 | 100): string {
  const outline: Point[] = [[edge, 0], ...CRACK, [edge, 100]];
  return `polygon(${outline.map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
}

/** Insignia pentagonal con el icono de una fase o de una sección. Toma los tonos de data-stage. */
@Component({
  selector: 'bw-emblem',
  templateUrl: './emblem.svg.html',
  styles: `
    :host {
      position: relative;
      display: inline-block;
      flex: none;
      line-height: 0;
    }
    /* Las dos mitades se abren desde la base */
    .left,
    .right {
      position: absolute;
      inset: 0;
      transform: translate(-3%, 1%) rotate(-8deg);
      transform-origin: 50% 92%;
    }
    .right {
      transform: translate(3%, 1%) rotate(8deg);
    }
    svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    .dark {
      fill: var(--s-dark);
    }
    .mid {
      fill: var(--s-mid);
      stroke: var(--s-mid);
    }
    .base {
      fill: var(--s-base);
    }
    .light {
      fill: var(--s-light);
    }
    .dark-line {
      fill: none;
      stroke: var(--s-dark);
    }
    .light-line {
      fill: none;
      stroke: var(--s-light);
    }
    .round {
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[attr.data-stage]': 'broken() ? DISCARDED : (palette() ?? icon())',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
  },
})
export class Emblem {
  readonly icon = input.required<EmblemIcon>();
  /** Tonos distintos a los del propio icono, para el logo y el menú. */
  readonly palette = input<'BRAND' | 'NEUTRAL'>();
  readonly size = input(48);
  /** Parte en dos el emblema de una fase: hasta ahí llegó una postulación descartada. */
  readonly cracked = input(false);

  protected readonly DISCARDED = DISCARDED;
  protected readonly broken = computed(() => this.cracked() || this.icon() === DISCARDED);
  protected readonly pieces = computed(() => (this.broken() ? HALVES : WHOLE));
  protected readonly crack = points(CRACK.slice(1, -1));

  protected readonly outer = points(OUTER);
  protected readonly plate = points(pentagon(31.5));
  protected readonly bevel = BEVEL;
}
