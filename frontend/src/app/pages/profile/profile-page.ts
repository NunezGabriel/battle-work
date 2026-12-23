import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { errorMessage } from '../../core/http-error';
import { Profile } from '../../core/models';

const LINK = /^https?:\/\/.+/;

@Component({
  selector: 'bw-profile-page',
  imports: [ReactiveFormsModule],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private readonly api = inject(Api);
  private readonly auth = inject(Auth);

  protected readonly email = signal<string | null>(null);
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly problem = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    targetRole: '',
    location: '',
    linkedinUrl: ['', Validators.pattern(LINK)],
    portfolioUrl: ['', Validators.pattern(LINK)],
    about: '',
  });

  constructor() {
    this.api.profile().subscribe({
      next: (profile) => this.show(profile),
      error: (error) => this.problem.set(errorMessage(error)),
    });
    this.form.valueChanges.subscribe(() => this.saved.set(false));
  }

  protected submit(): void {
    this.submitted.set(true);
    this.problem.set('');
    if (this.form.invalid) {
      return;
    }
    const values = this.form.getRawValue();
    this.busy.set(true);
    this.api
      .updateProfile({
        name: values.name,
        targetRole: values.targetRole.trim() || null,
        location: values.location.trim() || null,
        linkedinUrl: values.linkedinUrl.trim() || null,
        portfolioUrl: values.portfolioUrl.trim() || null,
        about: values.about.trim() || null,
      })
      .subscribe({
        next: (profile) => {
          this.show(profile);
          this.auth.user.set(profile);
          this.saved.set(true);
          this.busy.set(false);
        },
        error: (error) => {
          this.problem.set(errorMessage(error));
          this.busy.set(false);
        },
      });
  }

  private show(profile: Profile): void {
    this.email.set(profile.email);
    this.form.setValue({
      name: profile.name,
      targetRole: profile.targetRole ?? '',
      location: profile.location ?? '',
      linkedinUrl: profile.linkedinUrl ?? '',
      portfolioUrl: profile.portfolioUrl ?? '',
      about: profile.about ?? '',
    });
  }
}
