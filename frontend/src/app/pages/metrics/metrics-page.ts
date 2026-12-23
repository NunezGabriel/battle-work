import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../core/api';
import { formatNumber } from '../../core/format';
import { errorMessage } from '../../core/http-error';
import { Metrics } from '../../core/models';
import { stateLabel, STAGES } from '../../core/stages';
import { Emblem } from '../../shared/emblem';
import { StageBars } from './stage-bars';

@Component({
  selector: 'bw-metrics-page',
  imports: [RouterLink, Emblem, StageBars],
  templateUrl: './metrics-page.html',
  styleUrl: './metrics-page.css',
})
export class MetricsPage {
  protected readonly metrics = signal<Metrics | null>(null);
  protected readonly problem = signal('');

  protected readonly stages = STAGES;
  protected readonly stateLabel = stateLabel;
  protected readonly formatNumber = formatNumber;

  protected readonly reachedBars = computed(() => {
    const { stages, total } = this.metrics()!;
    return stages.map((s) => ({
      stage: s.status,
      value: s.reached,
      text: String(s.reached),
      detail: `${s.reached} de ${total} llegaron (${Math.round((s.reached / total) * 100)}%). Ahora hay ${s.current} aquí.`,
    }));
  });

  /** "Contratado" es la última fase: nadie sale de ella, así que no tiene espera que medir. */
  protected readonly daysBars = computed(() =>
    this.metrics()!
      .stages.slice(0, -1)
      .map((s) => ({
        stage: s.status,
        value: s.averageDays,
        text: s.averageDays === null ? 'Sin datos' : formatNumber(s.averageDays),
        detail:
          s.averageDays === null
            ? 'Ninguna postulación ha salido de esta fase todavía.'
            : `${formatNumber(s.averageDays)} días en promedio antes de avanzar.`,
      })),
  );

  constructor() {
    inject(Api)
      .metrics()
      .subscribe({
        next: (metrics) => this.metrics.set(metrics),
        error: (error) => this.problem.set(errorMessage(error)),
      });
  }

  protected percent(value: number | null): string {
    return value === null ? '—' : `${formatNumber(value)}%`;
  }
}
