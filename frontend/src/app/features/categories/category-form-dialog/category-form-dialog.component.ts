import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertCircle, Check, LucideAngularModule } from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import { Category } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { TextareaComponent } from '../../../shared/components/textarea/textarea.component';

export interface CategoryFormDialogData {
  category?: Category;
}

const SWATCH_PALETTE = [
  '#5B5BD6',
  '#0E8F7B',
  '#C2410C',
  '#A23B8E',
  '#2A4BC9',
  '#0284C7',
  '#B45309',
  '#667085',
] as const;

@Component({
  selector: 'app-category-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    ModalComponent,
    InputComponent,
    TextareaComponent,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [title]="isEdit ? 'Edit category' : 'Add category'"
      [subtitle]="
        isSystem
          ? 'System category name is locked; you can update its description or badge color.'
          : 'Group related documents under a distinct label and color.'
      "
      (closed)="close()"
    >
      @if (serverError()) {
        <div
          class="mb-4 flex items-start gap-2.5 rounded-card border border-danger/30 bg-danger-bg px-3.5 py-2.5 text-sm text-danger"
          role="alert"
        >
          <lucide-icon [img]="alertIcon" [size]="17" [strokeWidth]="1.75" class="mt-0.5 shrink-0" />
          <span>{{ serverError() }}</span>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4" novalidate>
        <app-input
          label="Category name"
          placeholder="e.g., Legal"
          [required]="true"
          [helper]="isSystem ? 'Protected system category cannot be renamed.' : ''"
          formControlName="name"
          [error]="fieldError('name')"
        />

        <app-textarea
          label="Description"
          placeholder="Optional summary of documents in this category..."
          [rows]="2"
          [maxLength]="200"
          formControlName="description"
          [error]="fieldError('description')"
        />

        <div>
          <span class="mb-2 block text-sm font-medium text-ink-900 dark:text-ink-100">Badge color</span>
          <div class="flex flex-wrap items-center gap-2">
            @for (swatch of swatches; track swatch) {
              <button
                type="button"
                (click)="selectColor(swatch)"
                [attr.aria-label]="'Select color ' + swatch"
                [attr.aria-pressed]="form.controls.color.value.toUpperCase() === swatch.toUpperCase()"
                class="flex h-8 w-8 items-center justify-center rounded-full border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:shadow-focus"
                [style.background-color]="swatch"
                [class.border-ink-900]="form.controls.color.value.toUpperCase() === swatch.toUpperCase()"
                [class.border-transparent]="form.controls.color.value.toUpperCase() !== swatch.toUpperCase()"
              >
                @if (form.controls.color.value.toUpperCase() === swatch.toUpperCase()) {
                  <lucide-icon [img]="checkIcon" [size]="14" [strokeWidth]="2.25" class="text-white" />
                }
              </button>
            }
          </div>

          <div class="mt-3 flex items-center gap-3">
            <span
              class="h-6 w-6 shrink-0 rounded-md border border-ink-200"
              [style.background-color]="previewColor()"
            ></span>
            <app-input
              placeholder="#5B5BD6"
              formControlName="color"
              [error]="fieldError('color')"
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 border-t border-ink-200 pt-4">
          <app-button type="button" variant="secondary" (click)="close()">Cancel</app-button>
          <app-button type="submit" variant="primary" [loading]="saving()">
            {{ isEdit ? 'Save changes' : 'Create category' }}
          </app-button>
        </div>
      </form>
    </app-modal>
  `,
})
export class CategoryFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(DialogRef<Category | undefined>);
  private readonly data = inject<CategoryFormDialogData | null>(DIALOG_DATA, { optional: true });

  protected readonly swatches = SWATCH_PALETTE;
  protected readonly checkIcon = Check;
  protected readonly alertIcon = AlertCircle;

  protected readonly isEdit = !!this.data?.category;
  protected readonly isSystem = !!this.data?.category?.isSystem;

  protected readonly saving = signal<boolean>(false);
  protected readonly serverError = signal<string>('');

  protected readonly form = this.fb.nonNullable.group({
    name: [
      { value: this.data?.category?.name ?? '', disabled: this.isSystem },
      [Validators.required, Validators.minLength(2), Validators.maxLength(40)],
    ],
    description: [this.data?.category?.description ?? '', [Validators.maxLength(200)]],
    color: [
      this.data?.category?.color ?? SWATCH_PALETTE[0],
      [Validators.required, Validators.pattern(/^#[0-9a-fA-F]{6}$/)],
    ],
  });

  protected previewColor(): string {
    const val = this.form.controls.color.value;
    return /^#[0-9a-fA-F]{6}$/.test(val) ? val : '#5B5BD6';
  }

  protected selectColor(hex: string): void {
    this.form.controls.color.setValue(hex);
    this.form.controls.color.markAsDirty();
  }

  protected fieldError(controlName: 'name' | 'description' | 'color'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) {
      return controlName === 'name' ? 'Category name is required.' : 'Color is required.';
    }
    if (control.hasError('minlength')) {
      return 'Category name must be at least 2 characters.';
    }
    if (control.hasError('maxlength')) {
      return controlName === 'description'
        ? 'Description must be at most 200 characters.'
        : 'Category name must be at most 40 characters.';
    }
    if (control.hasError('pattern')) {
      return 'Enter a valid 6-digit hex color like #5B5BD6.';
    }
    return '';
  }

  protected close(result?: Category): void {
    this.dialogRef.close(result);
  }

  protected submit(): void {
    this.serverError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      name: raw.name.trim(),
      description: raw.description.trim(),
      color: raw.color.trim(),
    };

    this.saving.set(true);
    const request$ = this.data?.category
      ? this.categoryService.update(this.data.category.id, payload)
      : this.categoryService.create(payload);

    request$.subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toastService.success(
          this.isEdit ? 'Category updated' : 'Category created',
          res.data.name,
        );
        this.close(res.data);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        if (err instanceof HttpErrorResponse) {
          const body = err.error as ApiErrorBody | undefined;
          this.serverError.set(
            body?.error?.message || 'Unable to save category. Please check your input.',
          );
        } else {
          this.serverError.set('Unable to save category. Please try again.');
        }
      },
    });
  }
}
