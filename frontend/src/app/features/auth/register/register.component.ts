import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AlertCircle, LucideAngularModule } from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';

function passwordComplexityValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value ?? '';
  if (!value) return null;
  const hasLetter = /[A-Za-z]/.test(value);
  const hasNumber = /\d/.test(value);
  if (!hasLetter || !hasNumber) {
    return { complexity: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule, InputComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <h2 class="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
        Create your VaultFlow account
      </h2>
      <p class="mt-1.5 text-sm text-ink-500 dark:text-ink-400">
        Join your team on VaultFlow to upload, organize, and track documents.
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
          label="Full name"
          type="text"
          placeholder="Sujal Patel"
          autocomplete="name"
          [required]="true"
          formControlName="name"
          [error]="fieldError('name')"
        />

        <app-input
          label="Work email"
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
          placeholder="At least 10 characters"
          helper="10–72 characters with at least one letter and one number."
          autocomplete="new-password"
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
            Create account
          </app-button>
        </div>
      </form>

      <p class="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
        Already have an account?
        <a
          routerLink="/login"
          class="font-semibold text-cobalt-600 hover:text-cobalt-700 hover:underline focus-visible:outline-none focus-visible:underline dark:text-cobalt-300"
        >
          Sign in
        </a>
      </p>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  protected readonly alertIcon = AlertCircle;
  protected readonly submitting = signal<boolean>(false);
  protected readonly serverError = signal<string>('');

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(72),
        passwordComplexityValidator,
      ],
    ],
  });

  protected fieldError(controlName: 'name' | 'email' | 'password'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) {
      if (controlName === 'name') return 'Full name is required.';
      if (controlName === 'email') return 'Email is required.';
      return 'Password is required.';
    }
    if (control.hasError('minlength')) {
      return controlName === 'name'
        ? 'Name must be at least 2 characters.'
        : 'Password must be at least 10 characters.';
    }
    if (control.hasError('maxlength')) {
      return controlName === 'name'
        ? 'Name must be at most 80 characters.'
        : 'Password must be at most 72 characters.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('complexity')) {
      return 'Password must include at least one letter and one number.';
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
    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success('Account created', 'Welcome to Spreadme DMS.');
        void this.router.navigate(['/dashboard']);
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        if (err instanceof HttpErrorResponse) {
          const body = err.error as ApiErrorBody | undefined;
          this.serverError.set(
            body?.error?.message || 'Unable to create account. Please check your details.',
          );
        } else {
          this.serverError.set('Unable to create account. Please try again.');
        }
      },
    });
  }
}
