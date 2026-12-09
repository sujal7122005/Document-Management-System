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
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AlertCircle,
  Download,
  Eye,
  FileSearch,
  FileText,
  Loader2,
  LucideAngularModule,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-angular';
import { Subject, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs';
import { ApiErrorBody, PaginationMeta } from '../../../core/models/api.model';
import { Category } from '../../../core/models/category.model';
import { DocumentItem, DocumentQuery, DocumentSort } from '../../../core/models/document.model';
import { AuthService } from '../../../core/services/auth.service';
import { CategoryService } from '../../../core/services/category.service';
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
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { FileSizePipe } from '../../../shared/pipes/file-size.pipe';
import {
  extractFilenameFromDisposition,
  triggerBlobDownload,
} from '../../../shared/utils/download';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DatePipe,
    LucideAngularModule,
    PageHeaderComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    FileIconComponent,
    PaginationComponent,
    EmptyStateComponent,
    SkeletonComponent,
    FileSizePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Documents"
      subtitle="Search, filter, preview, and download documents across your team."
    >
      <a routerLink="/documents/upload">
        <app-button variant="primary" size="sm">
          <lucide-icon [img]="uploadIcon" [size]="15" [strokeWidth]="1.75" />
          <span>Upload document</span>
        </app-button>
      </a>
    </app-page-header>

    <app-card padding="sm" class="mb-5 block">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div class="relative flex-1 sm:max-w-sm">
            <lucide-icon
              [img]="searchIcon"
              [size]="16"
              [strokeWidth]="1.75"
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="search"
              [ngModel]="searchTerm()"
              (ngModelChange)="onSearchChange($event)"
              placeholder="Search by name, description, or file..."
              aria-label="Search documents"
              class="h-10 w-full rounded-input border border-ink-200 bg-white pl-9 pr-9 text-sm text-ink-900 placeholder:text-ink-400 transition-colors focus:border-cobalt-500 focus:outline-none focus:shadow-focus"
            />
            @if (searchTerm()) {
              <button
                type="button"
                (click)="clearSearch()"
                aria-label="Clear search"
                class="absolute inset-y-0 right-0 flex items-center px-2.5 text-ink-400 hover:text-ink-700 focus-visible:outline-none"
              >
                <lucide-icon [img]="clearIcon" [size]="15" [strokeWidth]="1.75" />
              </button>
            }
          </div>

          <select
            [ngModel]="selectedCategory()"
            (ngModelChange)="onCategoryChange($event)"
            aria-label="Filter by category"
            class="h-10 rounded-input border border-ink-200 bg-white px-3 text-sm text-ink-900 transition-colors focus:border-cobalt-500 focus:outline-none focus:shadow-focus sm:w-48"
          >
            <option value="">All categories</option>
            @for (cat of categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>

          <select
            [ngModel]="sortOrder()"
            (ngModelChange)="onSortChange($event)"
            aria-label="Sort documents"
            class="h-10 rounded-input border border-ink-200 bg-white px-3 text-sm text-ink-900 transition-colors focus:border-cobalt-500 focus:outline-none focus:shadow-focus sm:w-40"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div class="flex items-center justify-between gap-3 text-xs text-ink-500">
          <span class="tabular-nums">
            {{ meta().total }} {{ meta().total === 1 ? 'document' : 'documents' }}
          </span>
          @if (hasActiveFilters()) {
            <button
              type="button"
              (click)="clearFilters()"
              class="font-medium text-cobalt-600 hover:text-cobalt-700 hover:underline focus-visible:outline-none"
            >
              Clear filters
            </button>
          }
        </div>
      </div>
    </app-card>

    @if (loading()) {
      <app-skeleton variant="table" [count]="6" />
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900">{{ errorMessage() }}</p>
          <div class="mt-4">
            <app-button variant="secondary" size="sm" (click)="retryLoad()">
              <lucide-icon [img]="refreshIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Retry</span>
            </app-button>
          </div>
        </div>
      </app-card>
    } @else if (documents().length === 0) {
      @if (hasActiveFilters()) {
        <app-empty-state
          [icon]="searchEmptyIcon"
          title="No matching documents"
          description="Try adjusting your search query or category filter."
          actionLabel="Clear filters"
          (action)="clearFilters()"
        />
      } @else {
        <app-empty-state
          [icon]="fileIcon"
          title="No documents uploaded yet"
          description="Upload your first PDF, Word, Excel, or image file to share with your team."
          actionLabel="Upload document"
          (action)="goToUpload()"
        />
      }
    } @else {
      <!-- Desktop table -->
      <div class="hidden overflow-hidden rounded-card border border-ink-200 bg-white shadow-card md:block">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead class="sticky top-0 bg-ink-100 text-[13px] font-semibold uppercase tracking-wide text-ink-600">
              <tr>
                <th class="px-4 py-3">Document</th>
                <th class="px-4 py-3">Category</th>
                <th class="px-4 py-3">Type</th>
                <th class="px-4 py-3">Size</th>
                <th class="px-4 py-3">Uploaded by</th>
                <th class="px-4 py-3">Uploaded</th>
                <th class="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ink-200 text-sm">
              @for (doc of documents(); track doc.id) {
                <tr class="h-14 transition-colors duration-150 hover:bg-ink-50">
                  <td class="max-w-xs px-4 py-2.5">
                    <div class="flex items-center gap-3">
                      <app-file-icon [extension]="doc.extension" size="sm" />
                      <div class="min-w-0">
                        <a
                          [routerLink]="['/documents', doc.id]"
                          class="block truncate font-medium text-ink-900 hover:text-cobalt-600 focus-visible:outline-none focus-visible:underline"
                        >
                          {{ doc.name }}
                        </a>
                        <p class="truncate text-xs text-ink-500">
                          {{ doc.description || doc.originalFileName }}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-2.5">
                    <app-badge [color]="doc.category.color" [dot]="true">
                      {{ doc.category.name }}
                    </app-badge>
                  </td>
                  <td class="px-4 py-2.5 font-medium uppercase text-ink-600">
                    {{ doc.extension }}
                  </td>
                  <td class="px-4 py-2.5 tabular-nums text-ink-600">
                    {{ doc.sizeBytes | fileSize }}
                  </td>
                  <td class="px-4 py-2.5 text-ink-600">{{ doc.uploadedBy.name }}</td>
                  <td class="px-4 py-2.5 tabular-nums text-ink-500">
                    {{ doc.createdAt | date: 'MMM d, y' }}
                  </td>
                  <td class="px-4 py-2.5">
                    <div class="flex items-center justify-end gap-1">
                      <a
                        [routerLink]="['/documents', doc.id]"
                        aria-label="View details"
                        title="View details"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-button text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        <lucide-icon [img]="viewIcon" [size]="16" [strokeWidth]="1.75" />
                      </a>

                      <button
                        type="button"
                        (click)="downloadDocument(doc)"
                        [disabled]="downloadingId() === doc.id"
                        aria-label="Download document"
                        title="Download"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-button text-ink-500 transition-colors hover:bg-ink-100 hover:text-cobalt-600 focus-visible:outline-none focus-visible:shadow-focus disabled:opacity-50"
                      >
                        @if (downloadingId() === doc.id) {
                          <lucide-icon [img]="loaderIcon" [size]="16" [strokeWidth]="1.75" class="animate-spin text-cobalt-600" />
                        } @else {
                          <lucide-icon [img]="downloadIcon" [size]="16" [strokeWidth]="1.75" />
                        }
                      </button>

                      @if (canDelete(doc)) {
                        <button
                          type="button"
                          (click)="confirmDelete(doc)"
                          aria-label="Delete document"
                          title="Delete"
                          class="inline-flex h-8 w-8 items-center justify-center rounded-button text-ink-500 transition-colors hover:bg-danger-bg hover:text-danger focus-visible:outline-none focus-visible:shadow-focus"
                        >
                          <lucide-icon [img]="trashIcon" [size]="16" [strokeWidth]="1.75" />
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination
          [page]="meta().page"
          [limit]="meta().limit"
          [total]="meta().total"
          [totalPages]="meta().totalPages"
          (pageChange)="onPageChange($event)"
          (limitChange)="onLimitChange($event)"
        />
      </div>

      <!-- Mobile card list -->
      <div class="space-y-3 md:hidden">
        @for (doc of documents(); track doc.id) {
          <app-card padding="sm">
            <div class="flex items-start gap-3">
              <app-file-icon [extension]="doc.extension" size="md" />
              <div class="min-w-0 flex-1">
                <a
                  [routerLink]="['/documents', doc.id]"
                  class="block truncate text-sm font-semibold text-ink-900 hover:text-cobalt-600"
                >
                  {{ doc.name }}
                </a>
                @if (doc.description) {
                  <p class="mt-0.5 line-clamp-1 text-xs text-ink-500">{{ doc.description }}</p>
                }
                <div class="mt-2 flex flex-wrap items-center gap-2">
                  <app-badge [color]="doc.category.color">{{ doc.category.name }}</app-badge>
                  <span class="tabular-nums text-xs text-ink-500">
                    {{ doc.extension.toUpperCase() }} • {{ doc.sizeBytes | fileSize }}
                  </span>
                </div>
                <p class="mt-1.5 text-xs text-ink-500">
                  {{ doc.uploadedBy.name }} • {{ doc.createdAt | date: 'MMM d, y' }}
                </p>
              </div>
            </div>

            <div class="mt-3 flex items-center justify-end gap-2 border-t border-ink-100 pt-2.5">
              <a [routerLink]="['/documents', doc.id]">
                <app-button variant="ghost" size="sm">
                  <lucide-icon [img]="viewIcon" [size]="14" [strokeWidth]="1.75" />
                  <span>View</span>
                </app-button>
              </a>
              <app-button
                variant="secondary"
                size="sm"
                [loading]="downloadingId() === doc.id"
                (click)="downloadDocument(doc)"
              >
                <lucide-icon [img]="downloadIcon" [size]="14" [strokeWidth]="1.75" />
                <span>Download</span>
              </app-button>
              @if (canDelete(doc)) {
                <app-button variant="ghost" size="sm" (click)="confirmDelete(doc)">
                  <lucide-icon [img]="trashIcon" [size]="14" [strokeWidth]="1.75" class="text-danger" />
                </app-button>
              }
            </div>
          </app-card>
        }

        <div class="rounded-card border border-ink-200 bg-white shadow-card">
          <app-pagination
            [page]="meta().page"
            [limit]="meta().limit"
            [total]="meta().total"
            [totalPages]="meta().totalPages"
            (pageChange)="onPageChange($event)"
            (limitChange)="onLimitChange($event)"
          />
        </div>
      </div>
    }
  `,
})
export class DocumentListComponent implements OnInit {
  private readonly documentService = inject(DocumentService);
  private readonly categoryService = inject(CategoryService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(Dialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly uploadIcon = Upload;
  protected readonly searchIcon = Search;
  protected readonly clearIcon = X;
  protected readonly fileIcon = FileText;
  protected readonly searchEmptyIcon = FileSearch;
  protected readonly viewIcon = Eye;
  protected readonly downloadIcon = Download;
  protected readonly trashIcon = Trash2;
  protected readonly loaderIcon = Loader2;
  protected readonly alertIcon = AlertCircle;
  protected readonly refreshIcon = RefreshCw;

  protected readonly categories = signal<Category[]>([]);
  protected readonly documents = signal<DocumentItem[]>([]);
  protected readonly meta = signal<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  protected readonly searchTerm = signal<string>('');
  protected readonly selectedCategory = signal<string>('');
  protected readonly sortOrder = signal<DocumentSort>('newest');
  protected readonly page = signal<number>(1);
  protected readonly limit = signal<number>(10);

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly downloadingId = signal<string | null>(null);

  private readonly searchInput$ = new Subject<string>();
  private readonly fetchTrigger$ = new Subject<DocumentQuery>();

  protected readonly hasActiveFilters = computed(
    () => this.searchTerm().trim().length > 0 || this.selectedCategory().length > 0,
  );

  ngOnInit(): void {
    this.categoryService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => this.categories.set(res.data),
      });

    this.fetchTrigger$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set('');
        }),
        switchMap((query) => this.documentService.list(query)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          this.documents.set(res.data);
          if (res.meta) {
            this.meta.set(res.meta);
          }
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Failed to load documents. Please try again.');
        },
      });

    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((term) => {
        this.searchTerm.set(term);
        this.page.set(1);
        this.syncUrlAndFetch(true);
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const search = params.get('search') ?? '';
      const category = params.get('category') ?? '';
      const sortParam = params.get('sort');
      const sort: DocumentSort = sortParam === 'oldest' ? 'oldest' : 'newest';
      const pageNum = Math.max(1, Number(params.get('page') ?? 1) || 1);
      const limitNum = [10, 20, 50].includes(Number(params.get('limit')))
        ? Number(params.get('limit'))
        : 10;

      this.searchTerm.set(search);
      this.selectedCategory.set(category);
      this.sortOrder.set(sort);
      this.page.set(pageNum);
      this.limit.set(limitNum);

      this.triggerFetch();
    });
  }

  protected canDelete(doc: DocumentItem): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;
    return user.role === 'admin' || doc.uploadedBy.id === user.id;
  }

  protected onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.searchInput$.next(value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
    this.page.set(1);
    this.syncUrlAndFetch(true);
  }

  protected onCategoryChange(categoryId: string): void {
    this.selectedCategory.set(categoryId);
    this.page.set(1);
    this.syncUrlAndFetch(true);
  }

  protected onSortChange(sort: DocumentSort): void {
    this.sortOrder.set(sort);
    this.page.set(1);
    this.syncUrlAndFetch(true);
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.syncUrlAndFetch(false);
  }

  protected onLimitChange(nextLimit: number): void {
    this.limit.set(nextLimit);
    this.page.set(1);
    this.syncUrlAndFetch(true);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('');
    this.sortOrder.set('newest');
    this.page.set(1);
    this.syncUrlAndFetch(true);
  }

  protected retryLoad(): void {
    this.triggerFetch();
  }

  protected goToUpload(): void {
    void this.router.navigate(['/documents/upload']);
  }

  protected downloadDocument(doc: DocumentItem): void {
    this.downloadingId.set(doc.id);
    this.documentService
      .download(doc.id, false)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.downloadingId.set(null);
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
          this.downloadingId.set(null);
          this.toastService.error('Download failed', `Unable to download "${doc.name}".`);
        },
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

  private deleteDocument(doc: DocumentItem): void {
    this.documentService
      .remove(doc.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.success('Document deleted', doc.name);
          if (this.documents().length === 1 && this.page() > 1) {
            this.page.update((p) => p - 1);
            this.syncUrlAndFetch(true);
          } else {
            this.triggerFetch();
          }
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

  private syncUrlAndFetch(replaceUrl: boolean): void {
    const queryParams: Record<string, string | number | null> = {
      search: this.searchTerm().trim() || null,
      category: this.selectedCategory() || null,
      sort: this.sortOrder() !== 'newest' ? this.sortOrder() : null,
      page: this.page() > 1 ? this.page() : null,
      limit: this.limit() !== 10 ? this.limit() : null,
    };

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      replaceUrl,
    });
  }

  private triggerFetch(): void {
    this.fetchTrigger$.next({
      search: this.searchTerm().trim() || undefined,
      category: this.selectedCategory() || undefined,
      sort: this.sortOrder(),
      page: this.page(),
      limit: this.limit(),
    });
  }
}
