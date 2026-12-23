import { Component, inject, input, numberAttribute, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Api } from '../../core/api';
import { errorMessage } from '../../core/http-error';
import { JobApplication, StageChange } from '../../core/models';
import { stateOf } from '../../core/stages';
import { ConfirmDialog } from '../../shared/confirm-dialog';
import { StageTag } from '../../shared/stage-tag';
import { ApplicationDialog } from './application-dialog';
import { Notes } from './notes';
import { StageTimeline } from './stage-timeline';

@Component({
  selector: 'bw-detail-page',
  imports: [RouterLink, ApplicationDialog, ConfirmDialog, Notes, StageTag, StageTimeline],
  templateUrl: './detail-page.html',
  styleUrl: './detail-page.css',
})
export class DetailPage implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);

  /** Viene de la URL. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly stateOf = stateOf;
  protected readonly application = signal<JobApplication | null>(null);
  protected readonly loadProblem = signal('');
  protected readonly problem = signal('');
  protected readonly editing = signal(false);
  protected readonly deleting = signal(false);

  ngOnInit(): void {
    this.api.application(this.id()).subscribe({
      next: (application) => this.application.set(application),
      error: (error) => this.loadProblem.set(errorMessage(error)),
    });
  }

  protected changeStage(change: StageChange): void {
    this.apply(this.api.changeStage(this.id(), change));
  }

  protected discard(date: string): void {
    this.apply(this.api.discardApplication(this.id(), date));
  }

  protected resume(): void {
    this.apply(this.api.resumeApplication(this.id()));
  }

  private apply(change: Observable<JobApplication>): void {
    this.problem.set('');
    change.subscribe({
      next: (application) => this.application.set(application),
      error: (error) => this.problem.set(errorMessage(error)),
    });
  }

  protected updated(application: JobApplication): void {
    this.application.set(application);
    this.editing.set(false);
  }

  protected remove(): void {
    this.deleting.set(false);
    this.problem.set('');
    this.api.deleteApplication(this.id()).subscribe({
      next: () => this.router.navigateByUrl('/postulaciones'),
      error: (error) => this.problem.set(errorMessage(error)),
    });
  }
}
