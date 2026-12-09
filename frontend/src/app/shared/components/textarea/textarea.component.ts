import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

let nextTextareaId = 0;

@Component({
  selector: 'app-textarea',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true,
    },
  ],
  template: `
    <div class="w-full">
      <div class="mb-1.5 flex items-center justify-between gap-2">
        @if (label()) {
          <label [for]="textareaId" class="block text-sm font-medium text-ink-900 dark:text-ink-100">
            {{ label() }}
            @if (required()) {
              <span class="text-danger" aria-hidden="true">*</span>
            }
          </label>
        }
        @if (maxLength() > 0) {
          <span class="tabular-nums text-xs text-ink-500">
            {{ value().length }}/{{ maxLength() }}
          </span>
        }
      </div>
      <textarea
        [id]="textareaId"
        [rows]="rows()"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [attr.maxlength]="maxLength() > 0 ? maxLength() : null"
        [attr.aria-invalid]="error() ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
        [class]="textareaClasses()"
      ></textarea>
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
export class TextareaComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly helper = input<string>('');
  readonly error = input<string>('');
  readonly required = input<boolean>(false);
  readonly rows = input<number>(3);
  readonly maxLength = input<number>(1000);

  protected readonly textareaId = `dms-textarea-${++nextTextareaId}`;
  protected readonly errorId = `${this.textareaId}-error`;
  protected readonly helperId = `${this.textareaId}-helper`;

  protected readonly value = signal<string>('');
  protected readonly isDisabled = signal<boolean>(false);

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly describedBy = computed(() => {
    if (this.error()) return this.errorId;
    if (this.helper()) return this.helperId;
    return null;
  });

  protected readonly textareaClasses = computed(() => {
    const base =
      'w-full rounded-input border bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-colors duration-150 focus:outline-none disabled:cursor-not-allowed disabled:border-ink-300 disabled:bg-ink-50 disabled:text-ink-500 dark:bg-[#0B1020] dark:text-ink-100 dark:disabled:border-white/10 dark:disabled:bg-white/5';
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

  protected handleInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.value.set(target.value);
    this.onChange(target.value);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
