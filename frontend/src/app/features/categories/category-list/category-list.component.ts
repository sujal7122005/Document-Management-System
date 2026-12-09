import { Dialog } from '@angular/cdk/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AlertCircle,
  FolderKanban,
  Lock,
  LucideAngularModule,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-angular';
import { ApiErrorBody } from '../../../core/models/api.model';
import { Category } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { CardComponent } from '../../../shared/components/card/card.component';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { CategoryFormDialogComponent } from '../category-form-dialog/category-form-dialog.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [
    LucideAngularModule,
    PageHeaderComponent,
    ButtonComponent,
    CardComponent,
    BadgeComponent,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Categories"
      subtitle="Manage document categories and color labels across the workspace."
    >
      <app-button variant="primary" size="sm" (click)="openFormDialog()">
        <lucide-icon [img]="plusIcon" [size]="15" [strokeWidth]="1.75" />
        <span>Add category</span>
      </app-button>
    </app-page-header>

    @if (loading()) {
      <app-skeleton variant="card" [count]="4" />
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-8 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900">{{ errorMessage() }}</p>
          <div class="mt-4">
            <app-button variant="secondary" size="sm" (click)="loadCategories()">
              <lucide-icon [img]="refreshIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Retry</span>
            </app-button>
          </div>
        </div>
      </app-card>
    } @else if (categories().length === 0) {
      <app-empty-state
        [icon]="folderIcon"
        title="No categories yet"
        description="Create your first category to start organizing documents."
        actionLabel="Add category"
        (action)="openFormDialog()"
      />
    } @else {
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (cat of categories(); track cat.id) {
          <app-card padding="sm">
            <div class="flex h-full flex-col justify-between gap-4">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex min-w-0 items-center gap-2.5">
                    <span
                      class="h-3 w-3 shrink-0 rounded-full"
                      [style.background-color]="cat.color"
                      aria-hidden="true"
                    ></span>
                    <h2 class="truncate font-display text-base font-semibold text-ink-900 dark:text-white">
                      {{ cat.name }}
                    </h2>
                    @if (cat.isSystem) {
                      <span
                        class="inline-flex items-center gap-1 rounded-full border border-ink-200 bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-600 dark:border-white/15 dark:bg-white/10 dark:text-ink-300"
                        title="Protected system category"
                      >
                        <lucide-icon [img]="lockIcon" [size]="11" [strokeWidth]="1.75" />
                        <span>System</span>
                      </span>
                    }
                  </div>

                  <app-badge [color]="cat.color">
                    <span class="tabular-nums">{{ cat.documentCount ?? 0 }}</span>
                    <span>{{ (cat.documentCount ?? 0) === 1 ? 'doc' : 'docs' }}</span>
                  </app-badge>
                </div>

                <p class="mt-2 line-clamp-2 text-sm text-ink-500 dark:text-ink-400">
                  {{ cat.description || 'No description provided.' }}
                </p>
              </div>

              <div class="flex items-center justify-end gap-2 border-t border-ink-100 pt-3 dark:border-white/10">
                <app-button
                  variant="ghost"
                  size="sm"
                  (click)="openFormDialog(cat)"
                  [ariaLabel]="'Edit ' + cat.name"
                >
                  <lucide-icon [img]="editIcon" [size]="14" [strokeWidth]="1.75" />
                  <span>Edit</span>
                </app-button>

                @if (!cat.isSystem) {
                  <app-button
                    variant="ghost"
                    size="sm"
                    (click)="confirmDelete(cat)"
                    [ariaLabel]="'Delete ' + cat.name"
                  >
                    <lucide-icon [img]="trashIcon" [size]="14" [strokeWidth]="1.75" class="text-danger" />
                    <span class="text-danger">Delete</span>
                  </app-button>
                }
              </div>
            </div>
          </app-card>
        }
      </div>
    }
  `,
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(Dialog);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly plusIcon = Plus;
  protected readonly folderIcon = FolderKanban;
  protected readonly lockIcon = Lock;
  protected readonly editIcon = Pencil;
  protected readonly trashIcon = Trash2;
  protected readonly alertIcon = AlertCircle;
  protected readonly refreshIcon = RefreshCw;

  protected readonly categories = signal<Category[]>([]);
  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');

  ngOnInit(): void {
    this.loadCategories();
  }

  protected loadCategories(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.categoryService
      .list()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.categories.set(res.data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Could not load categories. Please try again.');
        },
      });
  }

  protected openFormDialog(category?: Category): void {
    const ref = this.dialog.open<Category | undefined>(CategoryFormDialogComponent, {
      backdropClass: 'dms-dialog-backdrop',
      panelClass: 'dms-dialog-panel',
      data: category ? { category } : null,
    });

    ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((saved) => {
      if (saved) {
        this.loadCategories();
      }
    });
  }

  protected confirmDelete(category: Category): void {
    const data: ConfirmDialogData = {
      title: 'Delete category',
      message:
        'Are you sure you want to delete this category? Categories currently assigned to documents cannot be deleted.',
      itemName: category.name,
      confirmLabel: 'Delete category',
      variant: 'danger',
    };

    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      backdropClass: 'dms-dialog-backdrop',
      panelClass: 'dms-dialog-panel',
      data,
    });

    ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((confirmed) => {
      if (confirmed) {
        this.performDelete(category);
      }
    });
  }

  private performDelete(category: Category): void {
    this.categoryService
      .remove(category.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.success('Category deleted', category.name);
          this.loadCategories();
        },
        error: (err: unknown) => {
          if (err instanceof HttpErrorResponse) {
            const body = err.error as ApiErrorBody | undefined;
            this.toastService.error(
              'Cannot delete category',
              body?.error?.message || 'This category could not be deleted.',
            );
          } else {
            this.toastService.error('Cannot delete category');
          }
        },
      });
  }
}
