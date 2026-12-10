import { Dialog } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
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
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  FileQuestion,
  LucideAngularModule,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import {
  DocumentItem,
  PreviewBlock,
  SpreadsheetSheetPreview,
} from '../../../core/models/document.model';
import { AuthService } from '../../../core/services/auth.service';
import { DocumentService } from '../../../core/services/document.service';
import { ToastService } from '../../../core/services/toast.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { FileIconComponent } from '../../../shared/components/file-icon/file-icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FileSizePipe } from '../../../shared/pipes/file-size.pipe';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import {
  extractFilenameFromDisposition,
  triggerBlobDownload,
} from '../../../shared/utils/download';
import { DocumentEditDialogComponent } from '../document-edit-dialog/document-edit-dialog.component';

@Component({
  selector: 'app-document-detail',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    LucideAngularModule,
    PageHeaderComponent,
    CardComponent,
    BadgeComponent,
    ButtonComponent,
    FileIconComponent,
    SkeletonComponent,
    EmptyStateComponent,
    FileSizePipe,
    RelativeTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <app-page-header
        title="Loading document…"
        [breadcrumbs]="[
          { label: 'Documents', route: '/documents' },
          { label: 'Details' }
        ]"
      />
      <app-skeleton variant="detail" />
    } @else if (notFound()) {
      <app-empty-state
        [icon]="notFoundIcon"
        title="Document not found"
        description="This document may have been deleted or the link is invalid."
        actionLabel="Back to documents"
        (action)="goBackToList()"
      />
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900 dark:text-white">{{ errorMessage() }}</p>
          <div class="mt-4 flex gap-3">
            <a routerLink="/documents">
              <app-button variant="secondary" size="sm">Back to list</app-button>
            </a>
            <app-button variant="primary" size="sm" (click)="reload()">
              <lucide-icon [img]="refreshIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Retry</span>
            </app-button>
          </div>
        </div>
      </app-card>
    } @else {
      @if (document(); as doc) {
        <app-page-header
          [title]="doc.name"
          [breadcrumbs]="[
            { label: 'Documents', route: '/documents' },
            { label: doc.name }
          ]"
        >
          <a routerLink="/documents">
            <app-button variant="secondary" size="sm">
              <lucide-icon [img]="backIcon" [size]="15" [strokeWidth]="1.75" />
              <span>Back</span>
            </app-button>
          </a>

          <app-button variant="secondary" size="sm" (click)="openEditDialog(doc)">
            <lucide-icon [img]="editIcon" [size]="15" [strokeWidth]="1.75" />
            <span>Edit</span>
          </app-button>

          <app-button
            variant="primary"
            size="sm"
            [loading]="downloading()"
            (click)="downloadDocument(doc)"
          >
            <lucide-icon [img]="downloadIcon" [size]="15" [strokeWidth]="1.75" />
            <span>Download</span>
          </app-button>

          @if (canDelete()) {
            <app-button variant="danger" size="sm" (click)="confirmDelete(doc)">
              <lucide-icon [img]="trashIcon" [size]="15" [strokeWidth]="1.75" />
              <span>Delete</span>
            </app-button>
          }
        </app-page-header>

        <div class="mb-4 flex items-center gap-2.5">
          <app-badge [color]="doc.category.color" [dot]="true">{{ doc.category.name }}</app-badge>
          <span class="tabular-nums text-xs text-ink-500 dark:text-ink-400">
            {{ doc.extension.toUpperCase() }} • {{ doc.sizeBytes | fileSize }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <!-- Preview panel -->
          <app-card class="lg:col-span-2">
            <div class="mb-4 flex items-center justify-between gap-2">
              <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                Document preview
              </h2>
              <span class="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-medium uppercase text-ink-600 dark:bg-white/10 dark:text-ink-300">
                {{ doc.extension }}
              </span>
            </div>

            @if (previewLoading()) {
              <div class="dms-skeleton h-[480px] w-full rounded-lg"></div>
            } @else if (previewError()) {
              <div
                class="flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-ink-200 bg-ink-50 px-6 py-10 text-center dark:border-white/10 dark:bg-[#0B1020]"
              >
                <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
                <p class="mt-2 text-sm font-medium text-ink-900 dark:text-white">
                  {{ previewError() }}
                </p>
                <div class="mt-4 flex flex-wrap justify-center gap-2.5">
                  <app-button variant="secondary" size="sm" (click)="loadPreview(doc)">
                    Retry preview
                  </app-button>
                  <app-button variant="primary" size="sm" (click)="downloadDocument(doc)">
                    Download file
                  </app-button>
                </div>
              </div>
            } @else if (previewType() === 'image' && imagePreviewUrl()) {
              <div
                class="flex max-h-[600px] items-center justify-center overflow-hidden rounded-lg border border-ink-200 bg-ink-50 p-4 dark:border-white/10 dark:bg-[#0B1020]"
              >
                <img
                  [src]="imagePreviewUrl()"
                  [alt]="doc.name"
                  class="max-h-[560px] w-auto rounded object-contain"
                />
              </div>
            } @else if (previewType() === 'pdf' && pdfPreviewUrl()) {
              <div class="overflow-hidden rounded-lg border border-ink-200 bg-ink-50 dark:border-white/10 dark:bg-[#0B1020]">
                <iframe
                  [src]="pdfPreviewUrl()"
                  [title]="doc.name + ' PDF preview'"
                  class="h-[560px] w-full border-0"
                ></iframe>
              </div>
            } @else if (previewType() === 'document') {
              @if (documentBlocks().length === 0) {
                <div
                  class="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 bg-ink-50/70 px-6 py-12 text-center dark:border-white/15 dark:bg-[#0B1020]"
                >
                  <app-file-icon [extension]="doc.extension" size="lg" />
                  <p class="mt-4 text-sm font-semibold text-ink-900 dark:text-white">
                    No readable text content found in this Word file
                  </p>
                  <p class="mt-1 text-xs text-ink-500 dark:text-ink-400">
                    The file may contain only scanned images or empty pages. Download to inspect locally.
                  </p>
                </div>
              } @else {
                @if (documentTruncated()) {
                  <div class="mb-3 rounded-lg border border-warning/30 bg-warning-bg px-3.5 py-2 text-xs text-warning">
                    Showing the first 400 content blocks for preview. Download the file to read the entire document.
                  </div>
                }
                <div
                  class="max-h-[580px] space-y-3 overflow-y-auto rounded-lg border border-ink-200 bg-ink-50/40 p-6 text-sm leading-relaxed text-ink-800 dark:border-white/10 dark:bg-[#0B1020] dark:text-ink-200"
                >
                  @for (block of documentBlocks(); track $index) {
                    @switch (block.type) {
                      @case ('heading') {
                        <h3
                          class="font-display font-bold text-ink-900 dark:text-white"
                          [class.text-xl]="block.level <= 1"
                          [class.text-lg]="block.level === 2"
                          [class.text-base]="block.level >= 3"
                        >
                          {{ block.text }}
                        </h3>
                      }
                      @case ('paragraph') {
                        <p class="whitespace-pre-line">{{ block.text }}</p>
                      }
                      @case ('list') {
                        @if (block.ordered) {
                          <ol class="list-decimal space-y-1 pl-6">
                            @for (item of block.items; track $index) {
                              <li>{{ item }}</li>
                            }
                          </ol>
                        } @else {
                          <ul class="list-disc space-y-1 pl-6">
                            @for (item of block.items; track $index) {
                              <li>{{ item }}</li>
                            }
                          </ul>
                        }
                      }
                      @case ('table') {
                        <div class="overflow-x-auto rounded-lg border border-ink-200 dark:border-white/10">
                          <table class="w-full border-collapse text-left text-xs">
                            <tbody>
                              @for (row of block.rows; track $index; let firstRow = $first) {
                                <tr
                                  [class]="
                                    firstRow
                                      ? 'bg-ink-100 font-semibold text-ink-900 dark:bg-[#151D35] dark:text-white'
                                      : 'border-t border-ink-200 dark:border-white/10'
                                  "
                                >
                                  @for (cell of row; track $index) {
                                    <td class="border-r border-ink-200 px-3 py-2 last:border-r-0 dark:border-white/10">
                                      {{ cell }}
                                    </td>
                                  }
                                </tr>
                              }
                            </tbody>
                          </table>
                        </div>
                      }
                    }
                  }
                </div>
              }
            } @else if (previewType() === 'spreadsheet') {
              @if (spreadsheetSheets().length === 0) {
                <div
                  class="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 bg-ink-50/70 px-6 py-12 text-center dark:border-white/15 dark:bg-[#0B1020]"
                >
                  <app-file-icon [extension]="doc.extension" size="lg" />
                  <p class="mt-4 text-sm font-semibold text-ink-900 dark:text-white">
                    This workbook contains no sheets
                  </p>
                </div>
              } @else {
                <!-- Sheet tabs -->
                <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap gap-1.5" role="tablist" aria-label="Worksheet tabs">
                    @for (sheet of spreadsheetSheets(); track sheet.name; let idx = $index) {
                      <button
                        type="button"
                        role="tab"
                        [attr.aria-selected]="activeSheetIndex() === idx"
                        (click)="activeSheetIndex.set(idx)"
                        [class]="sheetTabClasses(idx)"
                      >
                        {{ sheet.name }}
                      </button>
                    }
                  </div>
                  @if (activeSheet(); as sheet) {
                    <span class="tabular-nums text-xs text-ink-500 dark:text-ink-400">
                      {{ sheet.totalRows }} rows × {{ sheet.totalColumns }} cols
                    </span>
                  }
                </div>

                @if (activeSheet(); as sheet) {
                  @if (sheet.truncated) {
                    <div class="mb-3 rounded-lg border border-warning/30 bg-warning-bg px-3.5 py-2 text-xs text-warning">
                      Preview capped at 200 rows and 30 columns ({{ sheet.totalRows }} × {{ sheet.totalColumns }} total). Download the workbook to view all cells.
                    </div>
                  }

                  @if (sheet.rows.length === 0) {
                    <div class="rounded-lg border border-dashed border-ink-200 px-6 py-10 text-center text-sm text-ink-500 dark:border-white/15 dark:text-ink-400">
                      This worksheet is empty.
                    </div>
                  } @else {
                    <div class="max-h-[540px] overflow-auto rounded-lg border border-ink-200 bg-white dark:border-white/10 dark:bg-[#0B1020]">
                      <table class="w-full border-collapse text-left text-xs tabular-nums">
                        <thead class="sticky top-0 z-10 bg-ink-100 text-ink-600 dark:bg-[#151D35] dark:text-ink-300">
                          <tr>
                            <th class="w-10 border-b border-r border-ink-200 px-2.5 py-2 text-center font-semibold dark:border-white/10">
                              #
                            </th>
                            @for (colLabel of columnLabels(); track colLabel) {
                              <th class="min-w-[110px] border-b border-r border-ink-200 px-3 py-2 font-semibold last:border-r-0 dark:border-white/10">
                                {{ colLabel }}
                              </th>
                            }
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-ink-200 dark:divide-white/10">
                          @for (row of sheet.rows; track $index; let rowIdx = $index) {
                            <tr
                              class="transition-colors hover:bg-cobalt-50/40 dark:hover:bg-white/[0.03]"
                              [class.font-semibold]="rowIdx === 0"
                            >
                              <td class="border-r border-ink-200 bg-ink-50 px-2.5 py-2 text-center text-ink-500 dark:border-white/10 dark:bg-[#10172B] dark:text-ink-400">
                                {{ rowIdx + 1 }}
                              </td>
                              @for (cell of row; track $index) {
                                <td class="max-w-[260px] truncate border-r border-ink-200 px-3 py-2 text-ink-800 last:border-r-0 dark:border-white/10 dark:text-ink-200" [title]="cell">
                                  {{ cell }}
                                </td>
                              }
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  }
                }
              }
            } @else {
              <div
                class="flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 bg-ink-50/70 px-6 py-12 text-center dark:border-white/15 dark:bg-[#0B1020]"
              >
                <app-file-icon [extension]="doc.extension" size="lg" />
                <p class="mt-4 text-sm font-semibold text-ink-900 dark:text-white">
                  Preview not available for .{{ doc.extension }} files
                </p>
                <p class="mt-1 max-w-sm text-xs text-ink-500 dark:text-ink-400">
                  Download this file to view it in its native application.
                </p>
                <div class="mt-5">
                  <app-button
                    variant="secondary"
                    size="sm"
                    [loading]="downloading()"
                    (click)="downloadDocument(doc)"
                  >
                    <lucide-icon [img]="downloadIcon" [size]="15" [strokeWidth]="1.75" />
                    <span>Download {{ doc.originalFileName }}</span>
                  </app-button>
                </div>
              </div>
            }
          </app-card>

          <!-- Metadata card -->
          <app-card>
            <h2 class="mb-4 font-display text-base font-semibold text-ink-900 dark:text-white">
              Metadata
            </h2>
            <dl class="divide-y divide-ink-100 text-sm dark:divide-white/10">
              <div class="py-3 first:pt-0">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Original file name
                </dt>
                <dd class="mt-1 break-all font-medium text-ink-900 dark:text-white">
                  {{ doc.originalFileName }}
                </dd>
              </div>

              <div class="py-3">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Type
                </dt>
                <dd class="mt-1 text-ink-900 dark:text-white">
                  {{ doc.extension.toUpperCase() }}
                  <span class="block text-xs text-ink-500 dark:text-ink-400">{{ doc.mimeType }}</span>
                </dd>
              </div>

              <div class="py-3">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  File size
                </dt>
                <dd class="mt-1 tabular-nums text-ink-900 dark:text-white">
                  {{ doc.sizeBytes | fileSize }}
                </dd>
              </div>

              <div class="py-3">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Category
                </dt>
                <dd class="mt-1.5">
                  <app-badge [color]="doc.category.color" [dot]="true">
                    {{ doc.category.name }}
                  </app-badge>
                </dd>
              </div>

              <div class="py-3">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Uploaded by
                </dt>
                <dd class="mt-1 text-ink-900 dark:text-white">{{ doc.uploadedBy.name }}</dd>
              </div>

              <div class="py-3">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Uploaded on
                </dt>
                <dd class="mt-1 tabular-nums text-ink-900 dark:text-white">
                  {{ doc.createdAt | date: 'medium' }}
                  <span class="block text-xs text-ink-500 dark:text-ink-400">
                    {{ doc.createdAt | relativeTime }}
                  </span>
                </dd>
              </div>

              <div class="py-3 last:pb-0">
                <dt class="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">
                  Description
                </dt>
                <dd class="mt-1 whitespace-pre-wrap text-ink-700 dark:text-ink-300">
                  {{ doc.description || 'No description provided.' }}
                </dd>
              </div>
            </dl>
          </app-card>
        </div>
      }
    }
  `,
})
export class DocumentDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly documentService = inject(DocumentService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(Dialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly backIcon = ArrowLeft;
  protected readonly editIcon = Pencil;
  protected readonly downloadIcon = Download;
  protected readonly trashIcon = Trash2;
  protected readonly alertIcon = AlertCircle;
  protected readonly refreshIcon = RefreshCw;
  protected readonly notFoundIcon = FileQuestion;

  protected readonly document = signal<DocumentItem | null>(null);
  protected readonly loading = signal<boolean>(true);
  protected readonly notFound = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');
  protected readonly downloading = signal<boolean>(false);

  protected readonly previewLoading = signal<boolean>(false);
  protected readonly previewError = signal<string>('');
  protected readonly imagePreviewUrl = signal<string | null>(null);
  protected readonly pdfPreviewUrl = signal<SafeResourceUrl | null>(null);
  protected readonly documentBlocks = signal<PreviewBlock[]>([]);
  protected readonly documentTruncated = signal<boolean>(false);
  protected readonly spreadsheetSheets = signal<SpreadsheetSheetPreview[]>([]);
  protected readonly activeSheetIndex = signal<number>(0);

  private activeObjectUrl: string | null = null;
  private currentDocId = '';

  protected readonly canDelete = computed(() => {
    const doc = this.document();
    const user = this.authService.currentUser();
    if (!doc || !user) return false;
    return user.role === 'admin' || doc.uploadedBy.id === user.id;
  });

  protected readonly previewType = computed<
    'image' | 'pdf' | 'document' | 'spreadsheet' | 'unsupported'
  >(() => {
    const ext = this.document()?.extension.toLowerCase() ?? '';
    if (ext === 'pdf') return 'pdf';
    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') return 'image';
    if (ext === 'doc' || ext === 'docx') return 'document';
    if (ext === 'xls' || ext === 'xlsx') return 'spreadsheet';
    return 'unsupported';
  });

  protected readonly activeSheet = computed<SpreadsheetSheetPreview | null>(() => {
    const sheets = this.spreadsheetSheets();
    const idx = this.activeSheetIndex();
    return sheets[idx] ?? sheets[0] ?? null;
  });

  protected readonly columnLabels = computed<string[]>(() => {
    const sheet = this.activeSheet();
    if (!sheet || sheet.rows.length === 0) return [];
    const colCount = sheet.rows[0]?.length ?? 0;
    return Array.from({ length: colCount }, (_, i) => this.indexToColLetter(i));
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revokePreviewUrl();
    });
  }

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id') ?? '';
      if (!id) {
        this.notFound.set(true);
        this.loading.set(false);
        return;
      }
      this.currentDocId = id;
      this.fetchDocument(id);
    });
  }

  protected reload(): void {
    if (this.currentDocId) {
      this.fetchDocument(this.currentDocId);
    }
  }

  protected goBackToList(): void {
    void this.router.navigate(['/documents']);
  }

  protected sheetTabClasses(idx: number): string {
    const base =
      'rounded-button border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:shadow-focus';
    if (this.activeSheetIndex() === idx) {
      return `${base} border-cobalt-600 bg-cobalt-600 text-white`;
    }
    return `${base} border-ink-200 bg-white text-ink-700 hover:bg-ink-50 dark:border-white/15 dark:bg-[#151D35] dark:text-ink-200 dark:hover:bg-[#1C2644]`;
  }

  protected downloadDocument(doc: DocumentItem): void {
    this.downloading.set(true);
    this.documentService
      .download(doc.id, false)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.downloading.set(false);
          const blob = response.body;
          if (!blob) {
            this.toastService.error('Download failed', 'Empty file stream received.');
            return;
          }
          const disposition = response.headers.get('Content-Disposition');
          const filename = extractFilenameFromDisposition(disposition, doc.originalFileName);
          triggerBlobDownload(blob, filename);
        },
        error: () => {
          this.downloading.set(false);
          this.toastService.error('Download failed', `Unable to download "${doc.name}".`);
        },
      });
  }

  protected openEditDialog(doc: DocumentItem): void {
    const ref = this.dialog.open<DocumentItem | undefined>(DocumentEditDialogComponent, {
      backdropClass: 'dms-dialog-backdrop',
      panelClass: 'dms-dialog-panel',
      data: doc,
    });

    ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((updated) => {
      if (updated) {
        this.document.set(updated);
      }
    });
  }

  protected confirmDelete(doc: DocumentItem): void {
    const data: ConfirmDialogData = {
      title: 'Delete document',
      message: 'This permanently removes the file from private storage and cannot be undone.',
      itemName: doc.name,
      confirmLabel: 'Delete document',
      variant: 'danger',
    };

    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      backdropClass: 'dms-dialog-backdrop',
      panelClass: 'dms-dialog-panel',
      data,
    });

    ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((confirmed) => {
      if (confirmed) {
        this.deleteDocument(doc);
      }
    });
  }

  protected loadPreview(doc: DocumentItem): void {
    const kind = this.previewType();
    if (kind === 'unsupported') return;

    this.resetPreviewState();
    this.previewLoading.set(true);

    if (kind === 'image' || kind === 'pdf') {
      this.documentService
        .download(doc.id, true)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (response) => {
            this.previewLoading.set(false);
            const blob = response.body;
            if (!blob) {
              this.previewError.set('Preview could not be loaded.');
              return;
            }
            const url = URL.createObjectURL(blob);
            this.activeObjectUrl = url;
            if (kind === 'image') {
              this.imagePreviewUrl.set(url);
            } else {
              // App-created blob URL is explicitly permitted for PDF iframe preview per spec Section 10.4
              this.pdfPreviewUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
            }
          },
          error: () => {
            this.previewLoading.set(false);
            this.previewError.set('Preview is currently unavailable. Try downloading the file instead.');
          },
        });
      return;
    }

    this.documentService
      .getPreview(doc.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.previewLoading.set(false);
          if (res.data.kind === 'document') {
            this.documentBlocks.set(res.data.blocks);
            this.documentTruncated.set(res.data.truncated);
          } else if (res.data.kind === 'spreadsheet') {
            this.spreadsheetSheets.set(res.data.sheets);
            this.activeSheetIndex.set(0);
          }
        },
        error: () => {
          this.previewLoading.set(false);
          this.previewError.set('Unable to extract preview for this Office file. Try downloading instead.');
        },
      });
  }

  private fetchDocument(id: string): void {
    this.resetPreviewState();
    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set('');

    this.documentService
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.document.set(res.data);
          this.loading.set(false);
          this.loadPreview(res.data);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          if (err instanceof HttpErrorResponse && (err.status === 404 || err.status === 400)) {
            this.notFound.set(true);
            return;
          }
          this.errorMessage.set('Could not load document details. Please try again.');
        },
      });
  }

  private deleteDocument(doc: DocumentItem): void {
    this.documentService
      .remove(doc.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.success('Document deleted', doc.name);
          void this.router.navigate(['/documents']);
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse) {
            const body = err.error as ApiErrorBody | undefined;
            this.toastService.error(
              'Delete failed',
              body?.error?.message || 'Unable to delete document.',
            );
          } else {
            this.toastService.error('Delete failed');
          }
        },
      });
  }

  private indexToColLetter(index: number): string {
    let n = index;
    let result = '';
    while (n >= 0) {
      result = String.fromCharCode((n % 26) + 65) + result;
      n = Math.floor(n / 26) - 1;
    }
    return result;
  }

  private resetPreviewState(): void {
    this.revokePreviewUrl();
    this.previewError.set('');
    this.documentBlocks.set([]);
    this.documentTruncated.set(false);
    this.spreadsheetSheets.set([]);
    this.activeSheetIndex.set(0);
  }

  private revokePreviewUrl(): void {
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
    this.imagePreviewUrl.set(null);
    this.pdfPreviewUrl.set(null);
  }
}
