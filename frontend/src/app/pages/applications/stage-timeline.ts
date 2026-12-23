import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { formatDay, today } from '../../core/format';
import { StageChange, StageDates } from '../../core/models';
import { DISCARDED, stageIndex, StageKey, StateKey, stateLabel, STAGES } from '../../core/stages';
import { Emblem } from '../../shared/emblem';

/**
 * Las siete fases en línea. Al elegir una se confirma la fecha y se mueve la postulación.
 * Descartarla va aparte: congela la línea en la fase a la que llegó, hasta que se retome.
 */
@Component({
  selector: 'bw-stage-timeline',
  imports: [Emblem],
  templateUrl: './stage-timeline.html',
  styleUrl: './stage-timeline.css',
})
export class StageTimeline {
  readonly status = input.required<StageKey>();
  readonly dates = input.required<StageDates>();
  readonly discardedOn = input.required<string | null>();
  readonly moved = output<StageChange>();
  readonly discarded = output<string>();
  readonly resumed = output<void>();

  protected readonly DISCARDED = DISCARDED;
  protected readonly formatDay = formatDay;
  protected readonly stateLabel = stateLabel;

  protected readonly today = today();
  protected readonly currentIndex = computed(() => stageIndex(this.status()));

  protected readonly steps = computed(() =>
    STAGES.map((stage, i) => {
      const date = this.dates()[stage.key];
      const reached = i <= this.currentIndex();
      return {
        ...stage,
        reached,
        current: i === this.currentIndex(),
        detail: date ? formatDay(date) : reached ? 'Sin fecha' : '',
      };
    }),
  );

  /** Estado elegido y aún sin guardar; se olvida cuando llegan datos nuevos. */
  protected readonly selected = linkedSignal<StageDates, StateKey | null>({
    source: this.dates,
    computation: () => null,
  });
  protected readonly date = signal(this.today);

  protected readonly question = computed(() => {
    const target = this.selected();
    if (!target) {
      return null;
    }
    if (target === DISCARDED) {
      return {
        title: 'Descartar esta postulación',
        warning: `Quedará registrado que llegó hasta “${stateLabel(this.status())}”.`,
        action: 'Descartar',
      };
    }
    const index = stageIndex(target);
    const label = stateLabel(target);
    if (index === this.currentIndex()) {
      return { title: `Cambiar la fecha de “${label}”`, warning: '', action: 'Guardar fecha' };
    }
    return index > this.currentIndex()
      ? { title: `Pasar a “${label}”`, warning: '', action: 'Cambiar fase' }
      : {
          title: `Volver a “${label}”`,
          warning: 'Se borrarán las fechas de las fases posteriores.',
          action: 'Cambiar fase',
        };
  });

  /** La fecha no puede ser anterior a la de la última fase registrada antes del estado elegido. */
  protected readonly earliest = computed(() => {
    const target = this.selected();
    if (!target) {
      return '';
    }
    const until = target === DISCARDED ? STAGES.length : stageIndex(target);
    const previous = STAGES.slice(0, until)
      .map((stage) => this.dates()[stage.key])
      .filter((date) => date !== undefined);
    return previous.at(-1) ?? '';
  });

  protected select(stage: StageKey): void {
    this.selected.set(stage);
    this.date.set(this.dates()[stage] ?? this.today);
  }

  protected askToDiscard(): void {
    this.selected.set(DISCARDED);
    this.date.set(this.today);
  }

  protected confirm(event: Event): void {
    event.preventDefault();
    const target = this.selected();
    if (target === DISCARDED) {
      this.discarded.emit(this.date());
    } else if (target) {
      this.moved.emit({ status: target, reachedOn: this.date() });
    }
  }
}
