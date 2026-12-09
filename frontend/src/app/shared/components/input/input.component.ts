import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Eye, EyeOff, LucideAngularModule } from 'lucide-angular';

let nextInputId = 0;

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="w-full">
      @if (label()) {
        <label [for]="inputId" class="mb-1.5 block text-sm font-medium text-ink-900 dark:text-ink-100">
          {{ label() }}
          @if (required()) {
            <span class="text-danger" aria-hidden="true">*</span>
          }
        </label>
      }
      <div class="relative">
        <input
          [id]="inputId"
          [type]="resolvedType()"
          [value]="value()"
          [placeholder]="placeholder()"
          [disabled]="isDisabled()"
          [readonly]="readonly()"
          [attr.autocomplete]="autocomplete() || null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          (input)="handleInput($event)"
          (blur)="handleBlur()"
          [class]="inputClasses()"
        />
        @if (type() === 'password') {
          <button
            type="button"
            (click)="togglePasswordVisibility()"
            [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
            class="absolute inset-y-0 right-0 flex items-center px-3 text-ink-400 hover:text-ink-600 focus-visible:outline-none focus-visible:text-cobalt-600"
          >
            <lucide-icon
              [img]="showPassword() ? eyeOffIcon : eyeIcon"
              [size]="16"
              [strokeWidth]="1.75"
            />
          </button>
        }
      </div>
      @if (error()) {
        <p [id]="errorId" class="mt-1.5 text-xs font-medium text-danger" role="alert">
          {{ error() }}
        </p>
      } @else if (helper()) {
        <p [id]="helperId" class="mt-1.5 text-xs text-ink-500">
          {{ helper() }}
        </p>
      }
    </div>
  `,
})
export class InputComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'number'>('text');
  readonly placeholder = input<string>('');
  readonly helper = input<string>('');
  readonly error = input<string>('');
  readonly required = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly autocomplete = input<string>('');

  protected readonly inputId = `dms-input-${++nextInputId}`;
  protected readonly errorId = `${this.inputId}-error`;
  protected readonly helperId = `${this.inputId}-helper`;

  protected readonly value = signal<string>('');
  protected readonly isDisabled = signal<boolean>(false);
  protected readonly showPassword = signal<boolean>(false);

  protected readonly eyeIcon = Eye;
  protected readonly eyeOffIcon = EyeOff;

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly resolvedType = computed(() => {
    if (this.type() === 'password') {
      return this.showPassword() ? 'text' : 'password';
    }
    return this.type();
  });

  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.helper()) return this.helperId;
    return null;
  });

  protected readonly inputClasses = computed(() => {
    const base =
      'h-10 w-full rounded-input border bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:border-ink-300 disabled:bg-ink-50 disabled:text-ink-500 read-only:bg-ink-50 read-only:text-ink-600 dark:bg-[#0B1020] dark:text-ink-100 dark:disabled:border-white/10 dark:disabled:bg-white/5 dark:read-only:bg-white/5 dark:read-only:text-ink-300';
    const paddingRight = this.type() === 'password' ? 'pr-10' : '';
    const borderClass = this.error()
      ? 'border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgba(192,57,43,0.18)]'
      : 'border-ink-200 dark:border-white/15 focus:border-cobalt-500 focus:shadow-focus';
    return `${base} ${paddingRight} ${borderClass}`.trim();
  });

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.isDisabled.set(disabled);
  }

  protected handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value.set(target.value);
    this.onChange(target.value);
  }

  protected handleBlur(): void {
    this.onTouched();
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }
}
