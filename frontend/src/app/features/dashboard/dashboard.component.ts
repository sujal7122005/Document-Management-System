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
import { Router, RouterLink } from '@angular/router';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  FileText,
  FolderKanban,
  HardDrive,
  LucideAngularModule,
  RefreshCw,
  Upload,
} from 'lucide-angular';
import { DashboardSummary } from '../../core/models/document.model';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { FileIconComponent } from '../../shared/components/file-icon/file-icon.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { SkeletonComponent } from '../../shared/components/skeleton/skeleton.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { FileSizePipe } from '../../shared/pipes/file-size.pipe';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    PageHeaderComponent,
    StatCardComponent,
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
    <app-page-header
      [title]="greeting()"
      [subtitle]="todayLabel"
    >
      <a routerLink="/documents/upload">
        <app-button variant="primary" size="sm">
          <lucide-icon [img]="uploadIcon" [size]="15" [strokeWidth]="1.75" />
          <span>Upload document</span>
        </app-button>
      </a>
    </app-page-header>

    @if (loading()) {
      <div class="space-y-6">
        <app-skeleton variant="stat" [count]="4" />
        <app-skeleton variant="table" [count]="5" />
      </div>
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900">{{ errorMessage() }}</p>
          <div class="mt-4">
            <app-button variant="secondary" size="sm" (click)="loadSummary()">
              <lucide-icon [img]="refreshIcon" [size]="14" [strokeWidth]="1.75" />
              <span>Retry</span>
            </app-button>
          </div>
        </div>
      </app-card>
    } @else {
      @if (summary(); as data) {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <app-stat-card
            label="Total documents"
            [value]="data.totalDocuments"
            [icon]="fileIcon"
          />
          <app-stat-card
            label="Uploaded this month"
            [value]="data.uploadedThisMonth"
            [icon]="monthIcon"
            hint="UTC calendar month"
          />
          <app-stat-card
            label="Categories"
            [value]="data.categoryCount"
            [icon]="folderIcon"
          />
          <app-stat-card
            label="Storage used"
            [value]="(data.totalStorageBytes | fileSize)"
            [icon]="driveIcon"
          />
        </div>

        @if (data.totalDocuments === 0) {
          <div class="mt-6">
            <app-empty-state
              [icon]="fileIcon"
              title="Your workspace is ready"
              description="Upload your first PDF, Word, Excel, or image file to see category breakdowns and recent activity here."
              actionLabel="Upload document"
              (action)="goToUpload()"
            />
          </div>
        } @else {
          <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
            <!-- Documents by category -->
            <app-card class="lg:col-span-2">
              <div class="mb-4 flex items-center justify-between">
                <h2 class="font-display text-base font-semibold text-ink-900">
                  Documents by category
                </h2>
                <a
                  routerLink="/categories"
                  class="text-xs font-medium text-cobalt-600 hover:text-cobalt-700 hover:underline"
                >
                  Manage
                </a>
              </div>

              <div class="space-y-4">
                @for (cat of data.documentsByCategory; track cat.categoryId) {
                  <div>
                    <div class="mb-1.5 flex items-center justify-between text-sm">
                      <div class="flex items-center gap-2">
                        <span
                          class="h-2.5 w-2.5 shrink-0 rounded-full"
                          [style.background-color]="cat.color"
                          aria-hidden="true"
                        ></span>
                        <a
                          routerLink="/documents"
                          [queryParams]="{ category: cat.categoryId }"
                          class="font-medium text-ink-900 hover:text-cobalt-600"
                        >
                          {{ cat.name }}
                        </a>
                      </div>
                      <span class="tabular-nums text-xs font-semibold text-ink-600">
                        {{ cat.count }}
                      </span>
                    </div>
                    <div class="h-2 w-full overflow-hidden rounded-full bg-ink-100">
                      <div
                        class="h-full rounded-full transition-all duration-200"
                        [style.width.%]="barPercentage(cat.count, data.totalDocuments)"
                        [style.background-color]="cat.color"
                      ></div>
                    </div>
                  </div>
                }
              </div>
            </app-card>

            <!-- Recently uploaded -->
            <app-card class="lg:col-span-3">
              <div class="mb-4 flex items-center justify-between">
                <h2 class="font-display text-base font-semibold text-ink-900">
                  Recently uploaded
                </h2>
                <a
                  routerLink="/documents"
                  class="inline-flex items-center gap-1 text-xs font-medium text-cobalt-600 hover:text-cobalt-700 hover:underline"
                >
                  <span>View all</span>
                  <lucide-icon [img]="arrowIcon" [size]="13" [strokeWidth]="1.75" />
                </a>
              </div>

              <div class="divide-y divide-ink-100">
                @for (doc of data.recentDocuments; track doc.id) {
                  <div class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div class="flex min-w-0 items-center gap-3">
                      <app-file-icon [extension]="doc.extension" size="sm" />
                      <div class="min-w-0">
                        <a
                          [routerLink]="['/documents', doc.id]"
                          class="block truncate text-sm font-medium text-ink-900 hover:text-cobalt-600"
                        >
                          {{ doc.name }}
                        </a>
                        <p class="truncate text-xs text-ink-500">
                          {{ doc.uploadedBy.name }} • {{ doc.createdAt | relativeTime }}
                        </p>
                      </div>
                    </div>

                    <div class="flex shrink-0 items-center gap-2.5">
                      <app-badge [color]="doc.category.color">
                        {{ doc.category.name }}
                      </app-badge>
                      <span class="hidden tabular-nums text-xs text-ink-500 sm:inline">
                        {{ doc.sizeBytes | fileSize }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            </app-card>
          </div>
        }
      }
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly fileIcon = FileText;
  protected readonly monthIcon = CalendarClock;
  protected readonly folderIcon = FolderKanban;
  protected readonly driveIcon = HardDrive;
  protected readonly uploadIcon = Upload;
  protected readonly arrowIcon = ArrowRight;
  protected readonly alertIcon = AlertCircle;
  protected readonly refreshIcon = RefreshCw;

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly summary = signal<DashboardSummary | null>(null);

  protected readonly todayLabel = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  protected readonly greeting = computed(() => {
    const fullName = this.authService.currentUser()?.name ?? '';
    const firstName = fullName.split(' ').filter(Boolean)[0] ?? 'there';
    return `Welcome back, ${firstName}`;
  });

  ngOnInit(): void {
    this.loadSummary();
  }

  protected loadSummary(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.dashboardService
      .getSummary()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.summary.set(res.data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set('Could not load dashboard metrics. Please try again.');
        },
      });
  }

  protected barPercentage(count: number, total: number): number {
    if (total <= 0 || count <= 0) return 0;
    return Math.max(4, Math.round((count / total) * 100));
  }

  protected goToUpload(): void {
    void this.router.navigate(['/documents/upload']);
  }
}
