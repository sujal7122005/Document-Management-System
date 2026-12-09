import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ChevronDown, LucideAngularModule } from 'lucide-angular';

export interface SelectOption {
  value: string;
  label: string;
}

let nextSelectId = 0;

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="w-full">
      @if (label()) {
        <label [for]="selectId" class="mb-1.5 block text-sm font-medium text-ink-900 dark:text-ink-100">
          {{ label() }}
          @if (required()) {
            <span class="text-danger" aria-hidden="true">*</span>
          }
        </label>
      }
      <div class="relative">
        <select
          [id]="selectId"
          [value]="value()"
          [disabled]="isDisabled()"
          [attr.aria-label]="!label() ? ariaLabel() || null : null"
          [attr.aria-invalid]="error() ? 'true' : null"
          [attr.aria-describedby]="describedBy()"
          (change)="handleChange($event)"
          (blur)="handleBlur()"
          [class]="selectClasses()"
        >
          @if (placeholder()) {
            <option value="">{{ placeholder() }}</option>
          }
          @for (opt of options(); track opt.value) {
            <option [value]="opt.value">{{ opt.label }}</option>
          }
        </select>
        <lucide-icon
          [img]="chevronIcon"
          [size]="16"
          [strokeWidth]="1.75"
          class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
        />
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
export class SelectComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly placeholder = input<string>('');
  readonly options = input<SelectOption[]>([]);
  readonly helper = input<string>('');
  readonly error = input<string>('');
  readonly required = input<boolean>(false);

  protected readonly selectId = `dms-select-${++nextSelectId}`;
  protected readonly errorId = `${this.selectId}-error`;
  protected readonly helperId = `${this.selectId}-helper`;

  protected readonly value = signal<string>('');
  protected readonly isDisabled = signal<boolean>(false);
  protected readonly chevronIcon = ChevronDown;

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.helper()) return this.helperId;
    return null;
  });

  protected readonly selectClasses = computed(() => {
    const base =
      'h-10 w-full appearance-none rounded-input border bg-white pl-3 pr-9 text-sm text-ink-900 transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:border-ink-300 disabled:bg-ink-50 disabled:text-ink-500 dark:bg-[#0B1020] dark:text-ink-100 dark:disabled:border-white/10 dark:disabled:bg-white/5';
    const borderClass = this.error()
      ? 'border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgba(192,57,43,0.18)]'
      : 'border-ink-200 dark:border-white/15 focus:border-cobalt-500 focus:shadow-focus';
    return `${base} ${borderClass}`.trim();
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

  protected handleChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.value.set(target.value);
    this.onChange(target.value);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
