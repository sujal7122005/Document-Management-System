import { HttpErrorResponse, HttpEventType } from '@angular/common/http';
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
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AlertCircle, AlertTriangle, ArrowLeft, LucideAngularModule, Upload } from 'lucide-angular';
import { Subscription } from 'rxjs';
import { ApiErrorBody } from '../../../core/models/api.model';
import { Category } from '../../../core/models/category.model';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
import { DocumentService } from '../../../core/services/document.service';
import { ToastService } from '../../../core/services/toast.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import { FileDropzoneComponent } from '../../../shared/components/file-dropzone/file-dropzone.component';
import { InputComponent } from '../../../shared/components/input/input.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { TextareaComponent } from '../../../shared/components/textarea/textarea.component';
import { stripExtension } from '../../../shared/utils/file-validation';

interface DuplicateMatch {
  id: string;
  name: string;
}

@Component({
  selector: 'app-document-upload',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    CardComponent,
    FileDropzoneComponent,
    InputComponent,
    SelectComponent,
    TextareaComponent,
    ButtonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Upload document"
      subtitle="Add a verified PDF, Office document, or image to the shared workspace."
      [breadcrumbs]="[
        { label: 'Documents', route: '/documents' },
        { label: 'Upload' }
      ]"
    >
      <a routerLink="/documents">
        <app-button variant="secondary" size="sm">
          <lucide-icon [img]="backIcon" [size]="15" [strokeWidth]="1.75" />
          <span>Back to documents</span>
        </app-button>
      </a>
    </app-page-header>

    <div class="mx-auto max-w-2xl">
      <app-card>
        @if (duplicateMatch(); as dup) {
          <div
            class="mb-5 flex items-start gap-3 rounded-card border border-warning/35 bg-warning-bg px-4 py-3.5 text-sm text-warning"
            role="alert"
          >
            <lucide-icon [img]="warningIcon" [size]="18" [strokeWidth]="1.75" class="mt-0.5 shrink-0" />
            <div>
              <p class="font-semibold">This file already exists in the workspace.</p>
              <p class="mt-0.5 text-xs">
                Identical file content was previously uploaded as
                <a
                  [routerLink]="['/documents', dup.id]"
                  class="font-semibold underline underline-offset-2 hover:opacity-80"
                >
                  {{ dup.name || 'existing document' }}
                </a>.
              </p>
            </div>
          </div>
        }

        @if (serverError()) {
          <div
            class="mb-5 flex items-start gap-2.5 rounded-card border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger"
            role="alert"
          >
            <lucide-icon [img]="alertIcon" [size]="18" [strokeWidth]="1.75" class="mt-0.5 shrink-0" />
            <span>{{ serverError() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5" novalidate>
          <div>
            <span class="mb-1.5 block text-sm font-medium text-ink-900 dark:text-ink-100">
              Document file <span class="text-danger" aria-hidden="true">*</span>
            </span>
            <app-file-dropzone
              [selectedFile]="selectedFile()"
              [disabled]="uploading()"
              [externalError]="fileFieldError()"
              (fileSelected)="onFileSelected($event)"
              (validationError)="fileFieldError.set($event)"
            />
          </div>

          <app-input
            label="Document name"
            placeholder="e.g., Q4 Vendor Agreement"
            [required]="true"
            formControlName="name"
            [error]="fieldError('name')"
          />

          <app-select
            label="Category"
            placeholder="Select a category"
            [options]="categoryOptions()"
            [required]="true"
            formControlName="categoryId"
            [error]="fieldError('categoryId')"
          />

          <app-textarea
            label="Description"
            placeholder="Optional context, reference ID, or summary..."
            [rows]="3"
            [maxLength]="1000"
            formControlName="description"
            [error]="fieldError('description')"
          />

          <app-input
            label="Uploaded by"
            [readonly]="true"
            formControlName="uploadedByDisplay"
          />

          @if (uploading()) {
            <div class="rounded-card border border-cobalt-100 bg-cobalt-50/70 p-4">
              <div class="mb-2 flex items-center justify-between text-xs font-medium text-ink-700">
                <span>Uploading to private storage…</span>
                <span class="tabular-nums">{{ uploadProgress() }}%</span>
              </div>
              <div class="h-2 w-full overflow-hidden rounded-full bg-cobalt-100">
                <div
                  class="h-full rounded-full bg-cobalt-600 transition-all duration-150"
                  [style.width.%]="uploadProgress()"
                ></div>
              </div>
            </div>
          }

          <div class="flex flex-wrap items-center justify-end gap-3 border-t border-ink-200 pt-5 dark:border-white/10">
            @if (uploading()) {
              <app-button type="button" variant="secondary" (click)="cancelUpload()">
                Cancel upload
              </app-button>
            } @else {
              <a routerLink="/documents">
                <app-button type="button" variant="secondary">Cancel</app-button>
              </a>
            }

            <app-button type="submit" variant="primary" [loading]="uploading()">
              <lucide-icon [img]="uploadIcon" [size]="16" [strokeWidth]="1.75" />
              <span>Upload document</span>
            </app-button>
          </div>
        </form>
      </app-card>
    </div>
  `,
})
export class DocumentUploadComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly categoryService = inject(CategoryService);
  private readonly documentService = inject(DocumentService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly backIcon = ArrowLeft;
  protected readonly uploadIcon = Upload;
  protected readonly alertIcon = AlertCircle;
  protected readonly warningIcon = AlertTriangle;

  protected readonly categories = signal<Category[]>([]);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly fileFieldError = signal<string>('');
  protected readonly serverError = signal<string>('');
  protected readonly duplicateMatch = signal<DuplicateMatch | null>(null);
  protected readonly uploading = signal<boolean>(false);
  protected readonly uploadProgress = signal<number>(0);

  private activeUploadSub: Subscription | null = null;

  protected readonly uploaderName = computed(
    () => this.authService.currentUser()?.name ?? 'Signed-in user',
  );

  protected readonly categoryOptions = computed<SelectOption[]>(() =>
    this.categories().map((cat) => ({ value: cat.id, label: cat.name })),
  );

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    categoryId: ['', [Validators.required]],
    description: ['', [Validators.maxLength(1000)]],
    uploadedByDisplay: [{ value: '', disabled: true }],
  });

  ngOnInit(): void {
    this.form.controls.uploadedByDisplay.setValue(this.uploaderName());
    this.categoryService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.categories.set(res.data);
        },
        error: () => {
          this.toastService.error('Could not load categories');
        },
      });
  }

  protected onFileSelected(file: File | null): void {
    this.selectedFile.set(file);
    this.serverError.set('');
    this.duplicateMatch.set(null);

    if (file) {
      this.fileFieldError.set('');
      const nameControl = this.form.controls.name;
      if (!nameControl.dirty && !nameControl.value.trim()) {
        nameControl.setValue(stripExtension(file.name).slice(0, 150));
      }
    }
  }

  protected fieldError(controlName: 'name' | 'categoryId' | 'description'): string {
    const control = this.form.controls[controlName];
    if (!control.touched && !control.dirty) return '';
    if (control.hasError('required')) {
      return controlName === 'name'
        ? 'Document name is required.'
        : 'Please choose a category.';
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

  protected cancelUpload(): void {
    this.activeUploadSub?.unsubscribe();
    this.activeUploadSub = null;
    this.uploading.set(false);
    this.uploadProgress.set(0);
    this.toastService.info('Upload cancelled');
  }

  protected submit(): void {
    this.serverError.set('');
    this.duplicateMatch.set(null);

    const file = this.selectedFile();
    if (!file) {
      this.fileFieldError.set('Please select a file to upload.');
    }

    if (this.form.invalid || !file) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', raw.name.trim());
    formData.append('categoryId', raw.categoryId);
    if (raw.description.trim()) {
      formData.append('description', raw.description.trim());
    }

    this.uploading.set(true);
    this.uploadProgress.set(0);
    this.form.disable({ emitEvent: false });

    this.activeUploadSub = this.documentService
      .upload(formData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress) {
            const total = event.total ?? file.size;
            const percent = total > 0 ? Math.min(100, Math.round((event.loaded / total) * 100)) : 0;
            this.uploadProgress.set(percent);
          } else if (event.type === HttpEventType.Response) {
            this.uploading.set(false);
            this.form.enable({ emitEvent: false });
            this.form.controls.uploadedByDisplay.disable({ emitEvent: false });
            this.toastService.success('Document uploaded', raw.name.trim());
            void this.router.navigate(['/documents']);
          }
        },
        error: (err: unknown) => {
          this.uploading.set(false);
          this.uploadProgress.set(0);
          this.form.enable({ emitEvent: false });
          this.form.controls.uploadedByDisplay.disable({ emitEvent: false });
          this.mapServerError(err);
        },
      });
  }

  private mapServerError(err: unknown): void {
    if (!(err instanceof HttpErrorResponse)) {
      this.serverError.set('Upload failed. Please try again.');
      return;
    }

    const body = err.error as ApiErrorBody | undefined;
    const code = body?.error?.code;
    const message = body?.error?.message || 'Upload failed. Please verify your file and fields.';

    if (err.status === 409 && code === 'DUPLICATE_DOCUMENT') {
      const existingId =
        body?.error?.details?.find((d) => d.field === 'existingDocumentId')?.message ?? '';
      const existingName =
        body?.error?.details?.find((d) => d.field === 'existingDocumentName')?.message ??
        'Existing document';
      if (existingId) {
        this.duplicateMatch.set({ id: existingId, name: existingName });
        return;
      }
    }

    if (err.status === 413 || err.status === 415) {
      this.fileFieldError.set(message);
      return;
    }

    if (err.status === 400 && body?.error?.details) {
      for (const detail of body.error.details) {
        if (detail.field === 'file') {
          this.fileFieldError.set(detail.message);
        } else if (detail.field === 'name') {
          this.form.controls.name.setErrors({ server: detail.message });
        } else if (detail.field === 'categoryId') {
          this.form.controls.categoryId.setErrors({ server: detail.message });
        }
      }
    }

    this.serverError.set(message);
  }
}
