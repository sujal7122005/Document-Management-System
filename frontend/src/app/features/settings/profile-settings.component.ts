import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  AlertCircle,
  FileText,
  HardDrive,
  KeyRound,
  LucideAngularModule,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-angular';
import { ApiErrorBody } from '../../core/models/api.model';
import { UserStats } from '../../core/models/user.model';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { InputComponent } from '../../shared/components/input/input.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';

function passwordComplexityValidator(control: AbstractControl<string>): ValidationErrors | null {
  const value = control.value ?? '';
  if (!value) return null;
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return { complexity: true };
  }
  return null;
}

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    PageHeaderComponent,
    CardComponent,
    InputComponent,
    ButtonComponent,
    BadgeComponent,
    FileSizePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Account Settings"
      subtitle="Manage your profile details, security credentials, and display preferences."
    />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <!-- Overview card -->
      <app-card>
        @if (authService.currentUser(); as user) {
          <div class="flex flex-col items-center text-center">
            <div
              class="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cobalt-500 to-cobalt-700 font-display text-xl font-bold text-white shadow-card"
            >
              {{ initials() }}
            </div>
            <h2 class="mt-4 font-display text-lg font-semibold text-ink-900 dark:text-white">
              {{ user.name }}
            </h2>
            <p class="mt-0.5 text-sm text-ink-500 dark:text-ink-400">{{ user.email }}</p>
            <div class="mt-3">
              <app-badge [variant]="user.role === 'admin' ? 'saffron' : 'info'">
                <lucide-icon [img]="shieldIcon" [size]="12" [strokeWidth]="1.75" />
                <span>{{ user.role === 'admin' ? 'Administrator' : 'Team Member' }}</span>
              </app-badge>
            </div>
          </div>

          <div class="mt-6 space-y-3 border-t border-ink-200 pt-5 dark:border-white/10">
            <div class="flex items-center justify-between text-sm">
              <span class="flex items-center gap-2 text-ink-500 dark:text-ink-400">
                <lucide-icon [img]="fileIcon" [size]="15" [strokeWidth]="1.75" />
                <span>Your uploads</span>
              </span>
              <span class="font-semibold tabular-nums text-ink-900 dark:text-white">
                {{ stats()?.documentCount ?? 0 }}
              </span>
            </div>

            <div class="flex items-center justify-between text-sm">
              <span class="flex items-center gap-2 text-ink-500 dark:text-ink-400">
                <lucide-icon [img]="driveIcon" [size]="15" [strokeWidth]="1.75" />
                <span>Your storage</span>
              </span>
              <span class="font-semibold tabular-nums text-ink-900 dark:text-white">
                {{ (stats()?.totalStorageBytes ?? 0) | fileSize }}
              </span>
            </div>
          </div>

          <div class="mt-6 border-t border-ink-200 pt-5 dark:border-white/10">
            <p class="mb-2.5 text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-400">
              Appearance
            </p>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                (click)="themeService.setTheme('light')"
                [class]="themeButtonClasses('light')"
              >
                Light mode
              </button>
              <button
                type="button"
                (click)="themeService.setTheme('dark')"
                [class]="themeButtonClasses('dark')"
              >
                Dark mode
              </button>
            </div>
          </div>
        }
      </app-card>

      <div class="space-y-6 lg:col-span-2">
        <!-- Profile form -->
        <app-card>
          <div class="mb-5 flex items-center gap-2.5">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300">
              <lucide-icon [img]="userIcon" [size]="18" [strokeWidth]="1.75" />
            </div>
            <div>
              <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                Profile Information
              </h2>
              <p class="text-xs text-ink-500 dark:text-ink-400">
                Update how your name appears on uploaded documents and activity logs.
              </p>
            </div>
          </div>

          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="space-y-4" novalidate>
            <app-input
              label="Full name"
              [required]="true"
              formControlName="name"
              [error]="profileNameError()"
            />

            <app-input
              label="Email address"
              [readonly]="true"
              formControlName="emailDisplay"
              helper="Email address cannot be changed."
            />

            <div class="flex justify-end pt-2">
              <app-button type="submit" variant="primary" [loading]="savingProfile()">
                Save profile
              </app-button>
            </div>
          </form>
        </app-card>

        <!-- Security / Password form -->
        <app-card>
          <div class="mb-5 flex items-center gap-2.5">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300">
              <lucide-icon [img]="keyIcon" [size]="18" [strokeWidth]="1.75" />
            </div>
            <div>
              <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                Change Password
              </h2>
              <p class="text-xs text-ink-500 dark:text-ink-400">
                Choose a strong password with at least 10 characters, one letter, and one number.
              </p>
            </div>
          </div>

          @if (passwordError()) {
            <div
              class="mb-4 flex items-start gap-2.5 rounded-card border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
              role="alert"
            >
              <lucide-icon [img]="alertIcon" [size]="17" [strokeWidth]="1.75" class="mt-0.5 shrink-0" />
              <span>{{ passwordError() }}</span>
            </div>
          }

          <form [formGroup]="passwordForm" (ngSubmit)="savePassword()" class="space-y-4" novalidate>
            <app-input
              label="Current password"
              type="password"
              autocomplete="current-password"
              [required]="true"
              formControlName="currentPassword"
              [error]="pwError('currentPassword')"
            />

            <app-input
              label="New password"
              type="password"
              autocomplete="new-password"
              [required]="true"
              formControlName="newPassword"
              [error]="pwError('newPassword')"
            />

            <app-input
              label="Confirm new password"
              type="password"
              autocomplete="new-password"
              [required]="true"
              formControlName="confirmPassword"
              [error]="confirmMismatchError()"
            />

            <div class="flex justify-end pt-2">
              <app-button type="submit" variant="primary" [loading]="savingPassword()">
                Update password
              </app-button>
            </div>
          </form>
        </app-card>
      </div>
    </div>
  `,
})
export class ProfileSettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly authService = inject(AuthService);
  protected readonly themeService = inject(ThemeService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly userIcon = UserIcon;
  protected readonly keyIcon = KeyRound;
  protected readonly shieldIcon = ShieldCheck;
  protected readonly fileIcon = FileText;
  protected readonly driveIcon = HardDrive;
  protected readonly alertIcon = AlertCircle;

  protected readonly stats = signal<UserStats | null>(null);
  protected readonly savingProfile = signal<boolean>(false);
  protected readonly savingPassword = signal<boolean>(false);
  protected readonly passwordError = signal<string>('');

  protected readonly initials = computed(() => {
    const name = this.authService.currentUser()?.name ?? '';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
  });

  protected readonly profileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    emailDisplay: [{ value: '', disabled: true }],
  });

  protected readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(72),
        passwordComplexityValidator,
      ],
    ],
    confirmPassword: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({
        name: user.name,
        emailDisplay: user.email,
      });
    }

    this.authService
      .getStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => this.stats.set(res.data),
      });
  }

  protected themeButtonClasses(mode: 'light' | 'dark'): string {
    const active = this.themeService.theme() === mode;
    const base = 'rounded-button border px-3 py-2 text-xs font-medium transition-colors';
    if (active && mode === 'light') {
      return `${base} border-cobalt-600 bg-cobalt-50 text-cobalt-700`;
    }
    if (active && mode === 'dark') {
      return `${base} border-cobalt-500 bg-cobalt-900/40 text-cobalt-300`;
    }
    return `${base} border-ink-200 text-ink-600 dark:border-white/15 dark:text-ink-300`;
  }

  protected profileNameError(): string {
    const ctrl = this.profileForm.controls.name;
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'Full name is required.';
    if (ctrl.hasError('minlength')) return 'Name must be at least 2 characters.';
    if (ctrl.hasError('maxlength')) return 'Name must be at most 80 characters.';
    return '';
  }

  protected pwError(field: 'currentPassword' | 'newPassword'): string {
    const ctrl = this.passwordForm.controls[field];
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) {
      return field === 'currentPassword'
        ? 'Current password is required.'
        : 'New password is required.';
    }
    if (ctrl.hasError('minlength')) return 'Password must be at least 10 characters.';
    if (ctrl.hasError('maxlength')) return 'Password must be at most 72 characters.';
    if (ctrl.hasError('complexity')) {
      return 'Password must include at least one letter and one number.';
    }
    return '';
  }

  protected confirmMismatchError(): string {
    const confirm = this.passwordForm.controls.confirmPassword;
    if (!confirm.touched && !confirm.dirty) return '';
    if (confirm.hasError('required')) return 'Please confirm your new password.';
    if (confirm.value !== this.passwordForm.controls.newPassword.value) {
      return 'Passwords do not match.';
    }
    return '';
  }

  protected saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.savingProfile.set(true);
    this.authService
      .updateProfile({ name: this.profileForm.controls.name.value.trim() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.savingProfile.set(false);
          this.toastService.success('Profile updated');
        },
        error: () => {
          this.savingProfile.set(false);
          this.toastService.error('Could not update profile');
        },
      });
  }

  protected savePassword(): void {
    this.passwordError.set('');
    const newPw = this.passwordForm.controls.newPassword.value;
    const confirmPw = this.passwordForm.controls.confirmPassword.value;
    if (this.passwordForm.invalid || newPw !== confirmPw) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.savingPassword.set(true);
    this.authService
      .changePassword({
        currentPassword: this.passwordForm.controls.currentPassword.value,
        newPassword: newPw,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.savingPassword.set(false);
          this.passwordForm.reset();
          this.toastService.success('Password updated');
        },
        error: (err: unknown) => {
          this.savingPassword.set(false);
          if (err instanceof HttpErrorResponse) {
            const body = err.error as ApiErrorBody | undefined;
            this.passwordError.set(
              body?.error?.message || 'Unable to update password. Please check your input.',
            );
          } else {
            this.passwordError.set('Unable to update password.');
          }
        },
      });
  }
}
