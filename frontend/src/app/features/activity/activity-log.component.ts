import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Activity,
  AlertCircle,
  Download,
  FolderKanban,
  LucideAngularModule,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-angular';
import { ActivityAction, ActivityItem } from '../../core/models/activity.model';
import { PaginationMeta } from '../../core/models/api.model';
import { ActivityService } from '../../core/services/activity.service';
import { BadgeComponent, BadgeVariant } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-activity-log',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    DatePipe,
    LucideAngularModule,
    PageHeaderComponent,
    CardComponent,
    BadgeComponent,
    ButtonComponent,
    PaginationComponent,
    EmptyStateComponent,
    SkeletonComponent,
    RelativeTimePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Activity Log"
      subtitle="Audit trail of document uploads, downloads, bulk actions, and category updates."
    >
      <div class="flex items-center gap-2">
        <select
          [ngModel]="selectedAction()"
          (ngModelChange)="onActionFilterChange($event)"
          aria-label="Filter by activity type"
          class="h-9 rounded-input border border-ink-200 bg-white px-3 text-sm text-ink-900 focus:border-cobalt-500 focus:outline-none focus:shadow-focus dark:border-white/15 dark:bg-[#0B1020] dark:text-ink-100"
        >
          <option value="">All activities</option>
          <option value="document.upload">Uploads</option>
          <option value="document.download">Downloads</option>
          <option value="document.update">Document edits</option>
          <option value="document.delete">Document deletes</option>
          <option value="document.bulk_move">Bulk moves</option>
          <option value="document.bulk_delete">Bulk deletes</option>
          <option value="category.create">Category created</option>
          <option value="category.update">Category updated</option>
          <option value="category.delete">Category deleted</option>
        </select>
      </div>
    </app-page-header>

    @if (loading()) {
      <app-skeleton variant="table" [count]="6" />
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900 dark:text-white">{{ errorMessage() }}</p>
          <div class="mt-4">
            <app-button variant="secondary" size="sm" (click)="load()">
              <lucide-icon [img]="refreshIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Retry</span>
            </app-button>
          </div>
        </div>
      </app-card>
    } @else if (items().length === 0) {
      <app-empty-state
        [icon]="activityIcon"
        title="No activity recorded yet"
        description="Uploads, downloads, category changes, and bulk actions will appear here automatically."
      />
    } @else {
      <app-card padding="none">
        <div class="divide-y divide-ink-200 dark:divide-white/10">
          @for (entry of items(); track entry.id) {
            <div class="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-ink-50/70 dark:hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
              <div class="flex min-w-0 items-start gap-3.5">
                <div
                  class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300"
                >
                  <lucide-icon [img]="iconFor(entry.action)" [size]="17" [strokeWidth]="1.75" />
                </div>
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-semibold text-ink-900 dark:text-white">
                      {{ entry.actor.name }}
                    </span>
                    <app-badge [variant]="badgeVariantFor(entry.action)">
                      {{ labelFor(entry.action) }}
                    </app-badge>
                    @if (entry.targetType === 'document' && entry.targetId && entry.action !== 'document.delete') {
                      <a
                        [routerLink]="['/documents', entry.targetId]"
                        class="truncate text-sm font-medium text-cobalt-600 hover:underline dark:text-cobalt-300"
                      >
                        {{ entry.targetName }}
                      </a>
                    } @else {
                      <span class="truncate text-sm font-medium text-ink-700 dark:text-ink-200">
                        {{ entry.targetName }}
                      </span>
                    }
                  </div>
                  <p class="mt-1 text-xs text-ink-500 dark:text-ink-400">
                    {{ entry.actor.email }}
                  </p>
                </div>
              </div>

              <div class="shrink-0 text-left sm:text-right">
                <p class="text-xs font-medium text-ink-700 dark:text-ink-300">
                  {{ entry.createdAt | relativeTime }}
                </p>
                <p class="tabular-nums text-[11px] text-ink-500 dark:text-ink-400">
                  {{ entry.createdAt | date: 'MMM d, y • h:mm a' }}
                </p>
              </div>
            </div>
          }
        </div>

        <app-pagination
          [page]="meta().page"
          [limit]="meta().limit"
          [total]="meta().total"
          [totalPages]="meta().totalPages"
          (pageChange)="onPageChange($event)"
          (limitChange)="onLimitChange($event)"
        />
      </app-card>
    }
  `,
})
export class ActivityLogComponent implements OnInit {
  private readonly activityService = inject(ActivityService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly activityIcon = Activity;
  protected readonly alertIcon = AlertCircle;
  protected readonly refreshIcon = RefreshCw;

  protected readonly items = signal<ActivityItem[]>([]);
  protected readonly meta = signal<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  protected readonly selectedAction = signal<ActivityAction | ''>('');
  protected readonly page = signal<number>(1);
  protected readonly limit = signal<number>(10);
  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.activityService
      .list({
        action: this.selectedAction(),
        page: this.page(),
        limit: this.limit(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.items.set(res.data);
          if (res.meta) this.meta.set(res.meta);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Could not load activity log. Please try again.');
        },
      });
  }

  protected onActionFilterChange(action: ActivityAction | ''): void {
    this.selectedAction.set(action);
    this.page.set(1);
    this.load();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.load();
  }

  protected onLimitChange(nextLimit: number): void {
    this.limit.set(nextLimit);
    this.page.set(1);
    this.load();
  }

  protected iconFor(action: ActivityAction) {
    if (action === 'document.upload') return Upload;
    if (action === 'document.download') return Download;
    if (action === 'document.delete' || action === 'document.bulk_delete' || action === 'category.delete') {
      return Trash2;
    }
    if (action.startsWith('category.')) return FolderKanban;
    if (action === 'document.update' || action === 'document.bulk_move') return Pencil;
    return Activity;
  }

  protected badgeVariantFor(action: ActivityAction): BadgeVariant {
    if (action === 'document.upload' || action === 'category.create') return 'success';
    if (action === 'document.delete' || action === 'document.bulk_delete' || action === 'category.delete') {
      return 'danger';
    }
    if (action === 'document.bulk_move' || action === 'document.update' || action === 'category.update') {
      return 'warning';
    }
    return 'info';
  }

  protected labelFor(action: ActivityAction): string {
    const map: Record<ActivityAction, string> = {
      'document.upload': 'Uploaded',
      'document.update': 'Edited',
      'document.download': 'Downloaded',
      'document.delete': 'Deleted',
      'document.bulk_move': 'Bulk moved',
      'document.bulk_delete': 'Bulk deleted',
      'category.create': 'Created category',
      'category.update': 'Updated category',
      'category.delete': 'Deleted category',
    };
    return map[action];
  }
}

