import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlertCircle, LucideAngularModule } from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule, InputComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h2 class="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
        Sign in to VaultFlow
      </h2>
      <p class="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
        Enter your credentials to access team documents.
      </p>

      @if (serverError()) {
        <div
          class="mt-5 flex items-start gap-2.5 rounded-card border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger"
          role="alert"
        >
          <lucide-icon [img]="alertIcon" [size]="18" [strokeWidth]="1.75" class="mt-0.5 shrink-0" />
          <span>{{ serverError() }}</span>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4" novalidate>
        <app-input
          label="Email address"
          type="email"
          placeholder="you@company.com"
          autocomplete="email"
          [required]="true"
          formControlName="email"
          [error]="fieldError('email')"
        />

        <app-input
          label="Password"
          type="password"
          placeholder="Enter your password"
          autocomplete="current-password"
          [required]="true"
          formControlName="password"
          [error]="fieldError('password')"
        />

        <div class="pt-2">
          <app-button
            type="submit"
            variant="primary"
            [fullWidth]="true"
            [loading]="submitting()"
          >
            Sign in
          </app-button>
        </div>
      </form>

      <p class="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
        Don't have an account?
        <a
          routerLink="/register"
          class="font-semibold text-cobalt-600 hover:text-cobalt-700 hover:underline focus-visible:outline-none focus-visible:underline dark:text-cobalt-300"
        >
          Create an account
        </a>
      </p>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);

  protected readonly alertIcon = AlertCircle;
  protected readonly submitting = signal<boolean>(false);
  protected readonly serverError = signal<string>('');

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected fieldError(controlName: 'email' | 'password'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) {
      return controlName === 'email' ? 'Email is required.' : 'Password is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    return '';
  }

  protected submit(): void {
    this.serverError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success('Welcome back');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const target = returnUrl && returnUrl.startsWith('/') ? returnUrl : '/dashboard';
        void this.router.navigateByUrl(target);
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        if (err instanceof HttpErrorResponse) {
          const body = err.error as ApiErrorBody | undefined;
          this.serverError.set(
            body?.error?.message || 'Unable to sign in. Please verify your credentials.',
          );
        } else {
          this.serverError.set('Unable to sign in. Please try again.');
        }
      },
    });
  }
}
