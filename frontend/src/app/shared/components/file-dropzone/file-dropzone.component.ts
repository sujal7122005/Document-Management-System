import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  input,
  output,
  signal,
} from '@angular/core';
import { LucideAngularModule, UploadCloud, X } from 'lucide-angular';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import {
  ALLOWED_ACCEPT_ATTR,
  MAX_FILE_SIZE_MB,
  extractExtension,
  validateClientFile,
} from '../../utils/file-validation';
import { FileIconComponent } from '../file-icon/file-icon.component';

@Component({
  selector: 'app-file-dropzone',
  standalone: true,
  imports: [LucideAngularModule, FileIconComponent, FileSizePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <input
        #fileInput
        type="file"
        class="sr-only"
        [accept]="acceptAttr"
        [disabled]="disabled()"
        (change)="onFileInputChange($event)"
      />

      @if (selectedFile(); as file) {
        <div
          class="flex items-center justify-between gap-4 rounded-card border border-ink-200 bg-ink-50/70 p-4 dark:border-white/10 dark:bg-[#0B1020]"
        >
          <div class="flex min-w-0 items-center gap-3">
            <app-file-icon [extension]="extensionOf(file.name)" size="md" />
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-ink-900 dark:text-white">{{ file.name }}</p>
              <p class="tabular-nums text-xs text-ink-500 dark:text-ink-400">
                {{ extensionOf(file.name).toUpperCase() }} • {{ file.size | fileSize }}
              </p>
            </div>
          </div>
          @if (!disabled()) {
            <button
              type="button"
              (click)="clearFile()"
              aria-label="Remove selected file"
              class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-200/70 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:text-ink-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <lucide-icon [img]="closeIcon" [size]="16" [strokeWidth]="1.75" />
            </button>
          }
        </div>
      } @else {
        <div
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event)"
          [class]="dropzoneClasses()"
        >
          <div
            class="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300"
          >
            <lucide-icon [img]="uploadIcon" [size]="24" [strokeWidth]="1.75" />
          </div>
          <p class="text-sm font-medium text-ink-900 dark:text-ink-100">
            Drag and drop your file here, or
            <button
              type="button"
              [disabled]="disabled()"
              (click)="openPicker()"
              class="font-semibold text-cobalt-600 underline-offset-2 hover:text-cobalt-700 hover:underline focus-visible:outline-none focus-visible:shadow-focus dark:text-cobalt-300 dark:hover:text-cobalt-200"
            >
              browse from your computer
            </button>
          </p>
          <p class="mt-1.5 text-xs text-ink-500 dark:text-ink-400">
            Supported: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG — max {{ maxFileSizeMb }} MB
          </p>
        </div>
      }

      @if (errorMessage()) {
        <p class="mt-2 text-xs font-medium text-danger" role="alert">{{ errorMessage() }}</p>
      }
    </div>
  `,
})
export class FileDropzoneComponent {
  @ViewChild('fileInput') private fileInputRef?: ElementRef<HTMLInputElement>;

  readonly selectedFile = input<File | null>(null);
  readonly disabled = input<boolean>(false);
  readonly externalError = input<string>('');

  readonly fileSelected = output<File | null>();
  readonly validationError = output<string>();

  protected readonly uploadIcon = UploadCloud;
  protected readonly closeIcon = X;
  protected readonly acceptAttr = ALLOWED_ACCEPT_ATTR;
  protected readonly maxFileSizeMb = MAX_FILE_SIZE_MB;

  protected readonly isDragOver = signal<boolean>(false);
  protected readonly localError = signal<string>('');

  protected errorMessage(): string {
    return this.localError() || this.externalError();
  }

  protected dropzoneClasses(): string {
    const base =
      'flex flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors duration-150';
    if (this.isDragOver()) {
      return `${base} border-cobalt-500 bg-cobalt-50 dark:bg-cobalt-900/20`;
    }
    if (this.errorMessage()) {
      return `${base} border-danger bg-white dark:bg-[#0B1020]`;
    }
    return `${base} border-ink-300 bg-white dark:border-white/15 dark:bg-[#0B1020]`;
  }

  protected extensionOf(name: string): string {
    return extractExtension(name);
  }

  protected openPicker(): void {
    this.fileInputRef?.nativeElement.click();
  }

  protected clearFile(): void {
    this.localError.set('');
    if (this.fileInputRef?.nativeElement) {
      this.fileInputRef.nativeElement.value = '';
    }
    this.fileSelected.emit(null);
    this.validationError.emit('');
  }

  protected onFileInputChange(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] ?? null;
    if (file) {
      this.handleCandidateFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled()) {
      this.isDragOver.set(true);
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    if (this.disabled()) return;
    const file = event.dataTransfer?.files?.[0] ?? null;
    if (file) {
      this.handleCandidateFile(file);
    }
  }

  private handleCandidateFile(file: File): void {
    const result = validateClientFile(file);
    if (!result.valid) {
      this.localError.set(result.error ?? 'Invalid file.');
      this.fileSelected.emit(null);
      this.validationError.emit(result.error ?? 'Invalid file.');
      return;
    }
    this.localError.set('');
    this.validationError.emit('');
    this.fileSelected.emit(file);
  }
}
