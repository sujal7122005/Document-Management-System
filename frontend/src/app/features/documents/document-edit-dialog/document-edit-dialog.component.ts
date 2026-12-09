import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertCircle, LucideAngularModule } from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import { Category } from '../../../core/models/category.model';
import { DocumentItem } from '../../../core/models/document.model';
import { CategoryService } from '../../../core/services/category.service';
import { DocumentService } from '../../../core/services/document.service';
import { ToastService } from '../../../core/services/toast.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { TextareaComponent } from '../../../shared/components/textarea/textarea.component';

@Component({
  selector: 'app-document-edit-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    ModalComponent,
    InputComponent,
    SelectComponent,
    TextareaComponent,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      title="Edit document details"
      subtitle="Update the document display name, category, or description."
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
          label="Document name"
          [required]="true"
          formControlName="name"
          [error]="fieldError('name')"
        />

        <app-select
          label="Category"
          [options]="categoryOptions()"
          [required]="true"
          formControlName="categoryId"
          [error]="fieldError('categoryId')"
        />

        <app-textarea
          label="Description"
          [rows]="3"
          [maxLength]="1000"
          formControlName="description"
          [error]="fieldError('description')"
        />

        <div class="flex justify-end gap-3 border-t border-ink-200 pt-4">
          <app-button type="button" variant="secondary" (click)="close()">Cancel</app-button>
          <app-button type="submit" variant="primary" [loading]="saving()">Save changes</app-button>
        </div>
      </form>
    </app-modal>
  `,
})
export class DocumentEditDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly documentService = inject(DocumentService);
  private readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(DialogRef<DocumentItem | undefined>);
  private readonly doc = inject<DocumentItem>(DIALOG_DATA);

  protected readonly alertIcon = AlertCircle;
  protected readonly categories = signal<Category[]>([]);
  protected readonly saving = signal<boolean>(false);
  protected readonly serverError = signal<string>('');

  protected readonly categoryOptions = computed<SelectOption[]>(() =>
    this.categories().map((cat) => ({ value: cat.id, label: cat.name })),
  );

  protected readonly form = this.fb.nonNullable.group({
    name: [this.doc.name, [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    categoryId: [this.doc.category.id, [Validators.required]],
    description: [this.doc.description ?? '', [Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    this.categoryService.list().subscribe({
      next: (res) => this.categories.set(res.data),
    });
  }

  protected fieldError(controlName: 'name' | 'categoryId' | 'description'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) {
      return controlName === 'name' ? 'Document name is required.' : 'Category is required.';
    }
    if (control.hasError('minlength')) {
      return 'Document name must be at least 2 characters.';
    }
    if (control.hasError('maxlength')) {
      return controlName === 'description'
        ? 'Description must be at most 1000 characters.'
        : 'Document name must be at most 150 characters.';
    }
    return '';
  }

  protected close(updated?: DocumentItem): void {
    this.dialogRef.close(updated);
  }

  protected submit(): void {
    this.serverError.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);
    this.documentService
      .update(this.doc.id, {
        name: raw.name.trim(),
        categoryId: raw.categoryId,
        description: raw.description.trim(),
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.toastService.success('Document updated', res.data.name);
          this.close(res.data);
        },
        error: (err: unknown) => {
          this.saving.set(false);
          if (err instanceof HttpErrorResponse) {
            const body = err.error as ApiErrorBody | undefined;
            this.serverError.set(body?.error?.message || 'Unable to update document.');
          } else {
            this.serverError.set('Unable to update document.');
          }
        },
      });
  }
}
