import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { ApplicationSummary } from '../../core/models';
import { DISCARDED, stateLabel, StateKey, stateOf, STAGES } from '../../core/stages';
import { Emblem } from '../../shared/emblem';
import { ApplicationCard } from './application-card';
import { ApplicationDialog } from './application-dialog';

/** Todos los estados por los que se puede filtrar, en orden. */
const STATES: StateKey[] = [...STAGES.map((stage) => stage.key), DISCARDED];

@Component({
  selector: 'bw-applications-page',
  imports: [ApplicationCard, ApplicationDialog, Emblem],
  templateUrl: './applications-page.html',
  styleUrl: './applications-page.css',
})
export class ApplicationsPage {
  private readonly router = inject(Router);

  protected readonly applications = signal<ApplicationSummary[] | null>(null);
  protected readonly problem = signal('');
  protected readonly creating = signal(false);

  protected readonly search = signal('');
  protected readonly state = signal<StateKey | null>(null);

  /** Solo se ofrecen como filtro los estados que tienen alguna postulación. */
  protected readonly filters = computed(() =>
    STATES.map((key) => ({
      key,
      label: stateLabel(key),
      count: (this.applications() ?? []).filter((a) => stateOf(a) === key).length,
    })).filter((state) => state.count > 0),
  );

  protected readonly visible = computed(() => {
    const words = normalize(this.search()).split(/\s+/);
    const state = this.state();
    return (this.applications() ?? []).filter((a) => {
      const text = normalize(`${a.company} ${a.position}`);
      return (!state || stateOf(a) === state) && words.every((word) => text.includes(word));
    });
  });

  constructor() {
    inject(Api)
      .applications()
      .subscribe({
        next: (applications) => this.applications.set(applications),
        error: (error) => this.problem.set(errorMessage(error)),
      });
  }

  protected clearFilters(): void {
    this.search.set('');
    this.state.set(null);
  }

  protected open(id: number): void {
    this.router.navigate(['/postulaciones', id]);
  }
}

/** Minúsculas y sin tildes, para que "tecnico" encuentre "Técnico". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
