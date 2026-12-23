import { Component, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/auth';
import { errorMessage } from '../../core/http-error';
import { STAGES } from '../../core/stages';
import { Emblem } from '../../shared/emblem';

@Component({
  selector: 'bw-auth-page',
  imports: [ReactiveFormsModule, RouterLink, Emblem],
  templateUrl: './auth-page.html',
  styleUrl: './auth-page.css',
})
export class AuthPage {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  /** Viene de la ruta. */
  readonly mode = input.required<'login' | 'register'>();
  protected readonly registering = computed(() => this.mode() === 'register');

  protected readonly stages = STAGES;
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly problem = signal('');

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.maxLength(80)],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit(): void {
    this.submitted.set(true);
    this.problem.set('');
    const { name, email, password } = this.form.getRawValue();
    if (this.form.invalid || (this.registering() && (!name.trim() || password.length < 8))) {
      return;
    }

    this.busy.set(true);
    const request = this.registering()
      ? this.auth.register(name, email, password)
      : this.auth.login(email, password);
    request.subscribe({
      next: () => this.router.navigateByUrl('/postulaciones'),
      error: (error) => {
        this.problem.set(errorMessage(error));
        this.busy.set(false);
      },
    });
  }
}
