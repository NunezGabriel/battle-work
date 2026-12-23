import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  input,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api } from '../../core/api';
import { today } from '../../core/format';
import { errorMessage } from '../../core/http-error';
import { ApplicationDetails, JobApplication } from '../../core/models';
import { StageKey, STAGES } from '../../core/stages';

/** Alta de una postulación o, si recibe una, edición de sus datos. */
@Component({
  selector: 'bw-application-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './application-dialog.html',
  styleUrl: './application-dialog.css',
})
export class ApplicationDialog implements OnInit {
  private readonly api = inject(Api);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly application = input<JobApplication>();
  readonly saved = output<JobApplication>();
  readonly closed = output<void>();

  protected readonly stages = STAGES;
  protected readonly today = today();
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly problem = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    company: ['', [Validators.required, Validators.pattern(/\S/)]],
    position: ['', [Validators.required, Validators.pattern(/\S/)]],
    jobUrl: ['', Validators.pattern(/^https?:\/\/.+/)],
    location: '',
    salary: '',
    status: 'EN_LA_MIRA' as StageKey,
    reachedOn: [this.today, Validators.required],
  });

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  ngOnInit(): void {
    const current = this.application();
    if (current) {
      this.form.patchValue({
        company: current.company,
        position: current.position,
        jobUrl: current.jobUrl ?? '',
        location: current.location ?? '',
        salary: current.salary ?? '',
      });
    }
  }

  protected submit(): void {
    this.submitted.set(true);
    this.problem.set('');
    if (this.form.invalid) {
      return;
    }

    const { status, reachedOn, ...values } = this.form.getRawValue();
    const details: ApplicationDetails = {
      company: values.company,
      position: values.position,
      jobUrl: values.jobUrl.trim() || null,
      location: values.location.trim() || null,
      salary: values.salary.trim() || null,
    };
    const current = this.application();

    this.busy.set(true);
    const request = current
      ? this.api.updateApplication(current.id, details)
      : this.api.createApplication(details, { status, reachedOn });
    request.subscribe({
      next: (application) => this.saved.emit(application),
      error: (error) => {
        this.problem.set(errorMessage(error));
        this.busy.set(false);
      },
    });
  }
}
