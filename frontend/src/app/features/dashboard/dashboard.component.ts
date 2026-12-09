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
  Activity,
  AlertCircle,
  ArrowRight,
  CalendarClock,
  FileText,
  FolderKanban,
  HardDrive,
  LucideAngularModule,
  RefreshCw,
  Settings,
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

interface DonutSegment {
  categoryId: string;
  name: string;
  color: string;
  count: number;
  percentage: number;
  dashArray: string;
  dashOffset: number;
}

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

    <!-- Quick actions -->
    <div class="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      @for (action of quickActions; track action.route) {
        <a
          [routerLink]="action.route"
          class="group flex items-center gap-3 rounded-card border border-ink-200 bg-white px-4 py-3 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-cobalt-400 dark:border-white/10 dark:bg-[#0F1629] dark:hover:border-cobalt-500/50"
        >
          <span
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 transition-colors group-hover:bg-cobalt-600 group-hover:text-white dark:bg-cobalt-500/15 dark:text-cobalt-300"
          >
            <lucide-icon [img]="action.icon" [size]="17" [strokeWidth]="1.75" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-ink-900 dark:text-white">
              {{ action.label }}
            </p>
            <p class="truncate text-xs text-ink-500 dark:text-ink-400">
              {{ action.caption }}
            </p>
          </div>
        </a>
      }
    </div>

    @if (loading()) {
      <div class="space-y-6">
        <app-skeleton variant="stat" [count]="4" />
        <app-skeleton variant="table" [count]="5" />
      </div>
    } @else if (errorMessage()) {
      <app-card>
        <div class="flex flex-col items-center justify-center py-10 text-center">
          <lucide-icon [img]="alertIcon" [size]="28" [strokeWidth]="1.75" class="text-danger" />
          <p class="mt-2 text-sm font-medium text-ink-900 dark:text-white">{{ errorMessage() }}</p>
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
              title="Your VaultFlow workspace is ready"
              description="Upload your first PDF, Word, Excel, or image file to see category charts, file-type breakdowns, and recent activity here."
              actionLabel="Upload document"
              (action)="goToUpload()"
            />
          </div>
        } @else {
          <div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <!-- SVG Donut chart: Category distribution -->
            <app-card class="lg:col-span-5">
              <div class="mb-4 flex items-center justify-between">
                <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                  Category breakdown
                </h2>
                <a
                  routerLink="/categories"
                  class="text-xs font-medium text-cobalt-600 hover:text-cobalt-700 hover:underline dark:text-cobalt-300"
                >
                  Manage
                </a>
              </div>

              <div class="flex flex-col items-center gap-6 sm:flex-row">
                <div class="relative flex h-44 w-44 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 140 140" class="h-44 w-44 -rotate-90" role="img" aria-label="Documents by category donut chart">
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="transparent"
                      stroke="currentColor"
                      stroke-width="18"
                      class="text-ink-100 dark:text-white/10"
                    />
                    @for (seg of donutSegments(); track seg.categoryId) {
                      <circle
                        cx="70"
                        cy="70"
                        r="52"
                        fill="transparent"
                        [attr.stroke]="seg.color"
                        [attr.stroke-width]="hoveredCategoryId() === seg.categoryId ? 22 : 18"
                        [attr.stroke-dasharray]="seg.dashArray"
                        [attr.stroke-dashoffset]="seg.dashOffset"
                        class="cursor-pointer transition-all duration-150"
                        (mouseenter)="hoveredCategoryId.set(seg.categoryId)"
                        (mouseleave)="hoveredCategoryId.set(null)"
                        (click)="openCategoryFilter(seg.categoryId)"
                      />
                    }
                  </svg>

                  <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    @if (hoveredSegment(); as active) {
                      <span class="font-display text-2xl font-bold tabular-nums text-ink-900 dark:text-white">
                        {{ active.count }}
                      </span>
                      <span class="max-w-[90px] truncate text-[11px] font-medium text-ink-500 dark:text-ink-400">
                        {{ active.name }}
                      </span>
                    } @else {
                      <span class="font-display text-2xl font-bold tabular-nums text-ink-900 dark:text-white">
                        {{ data.totalDocuments }}
                      </span>
                      <span class="text-[11px] font-medium text-ink-500 dark:text-ink-400">
                        Total files
                      </span>
                    }
                  </div>
                </div>

                <div class="w-full min-w-0 flex-1 space-y-2.5">
                  @for (cat of data.documentsByCategory; track cat.categoryId) {
                    <a
                      routerLink="/documents"
                      [queryParams]="{ category: cat.categoryId }"
                      (mouseenter)="hoveredCategoryId.set(cat.categoryId)"
                      (mouseleave)="hoveredCategoryId.set(null)"
                      class="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-sm transition-colors hover:bg-ink-50 dark:hover:bg-white/5"
                    >
                      <span class="flex min-w-0 items-center gap-2">
                        <span
                          class="h-2.5 w-2.5 shrink-0 rounded-full"
                          [style.background-color]="cat.color"
                        ></span>
                        <span class="truncate font-medium text-ink-800 dark:text-ink-200">
                          {{ cat.name }}
                        </span>
                      </span>
                      <span class="shrink-0 tabular-nums text-xs font-semibold text-ink-600 dark:text-ink-400">
                        {{ cat.count }}
                      </span>
                    </a>
                  }
                </div>
              </div>
            </app-card>

            <!-- Recently uploaded -->
            <app-card class="lg:col-span-7">
              <div class="mb-4 flex items-center justify-between">
                <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                  Recently uploaded
                </h2>
                <a
                  routerLink="/documents"
                  class="inline-flex items-center gap-1 text-xs font-medium text-cobalt-600 hover:text-cobalt-700 hover:underline dark:text-cobalt-300"
                >
                  <span>View all</span>
                  <lucide-icon [img]="arrowIcon" [size]="13" [strokeWidth]="1.75" />
                </a>
              </div>

              <div class="divide-y divide-ink-100 dark:divide-white/10">
                @for (doc of data.recentDocuments; track doc.id) {
                  <div class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div class="flex min-w-0 items-center gap-3">
                      <app-file-icon [extension]="doc.extension" size="sm" />
                      <div class="min-w-0">
                        <a
                          [routerLink]="['/documents', doc.id]"
                          class="block truncate text-sm font-medium text-ink-900 hover:text-cobalt-600 dark:text-white dark:hover:text-cobalt-300"
                        >
                          {{ doc.name }}
                        </a>
                        <p class="truncate text-xs text-ink-500 dark:text-ink-400">
                          {{ doc.uploadedBy.name }} • {{ doc.createdAt | relativeTime }}
                        </p>
                      </div>
                    </div>

                    <div class="flex shrink-0 items-center gap-2.5">
                      <app-badge [color]="doc.category.color">
                        {{ doc.category.name }}
                      </app-badge>
                      <span class="hidden tabular-nums text-xs text-ink-500 dark:text-ink-400 sm:inline">
                        {{ doc.sizeBytes | fileSize }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            </app-card>

            <!-- File-type breakdown -->
            @if (data.documentsByType && data.documentsByType.length > 0) {
              <app-card class="lg:col-span-12">
                <div class="mb-4 flex items-center justify-between">
                  <h2 class="font-display text-base font-semibold text-ink-900 dark:text-white">
                    Storage by file format
                  </h2>
                  <span class="tabular-nums text-xs text-ink-500 dark:text-ink-400">
                    {{ data.totalStorageBytes | fileSize }} total
                  </span>
                </div>
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  @for (ft of data.documentsByType; track ft.group) {
                    <div class="rounded-lg border border-ink-200 bg-ink-50/50 p-4 dark:border-white/10 dark:bg-[#0B1020]">
                      <div class="flex items-center justify-between">
                        <span class="flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
                          <span
                            class="h-2.5 w-2.5 rounded-full"
                            [style.background-color]="ft.color"
                          ></span>
                          {{ ft.group }}
                        </span>
                        <span class="tabular-nums text-xs font-medium text-ink-500 dark:text-ink-400">
                          {{ ft.count }} {{ ft.count === 1 ? 'file' : 'files' }}
                        </span>
                      </div>
                      <p class="mt-2 font-display text-lg font-bold tabular-nums text-ink-900 dark:text-white">
                        {{ ft.sizeBytes | fileSize }}
                      </p>
                      <div class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-ink-200 dark:bg-white/10">
                        <div
                          class="h-full rounded-full transition-all duration-200"
                          [style.width.%]="barPercentage(ft.count, data.totalDocuments)"
                          [style.background-color]="ft.color"
                        ></div>
                      </div>
                    </div>
                  }
                </div>
              </app-card>
            }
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

  protected readonly quickActions = [
    { label: 'Upload file', caption: 'Add PDF, Office, image', route: '/documents/upload', icon: Upload },
    { label: 'All documents', caption: 'Search & bulk manage', route: '/documents', icon: FileText },
    { label: 'Activity log', caption: 'Audit workspace events', route: '/activity', icon: Activity },
    { label: 'Settings', caption: 'Profile & security', route: '/settings', icon: Settings },
  ];

  protected readonly loading = signal<boolean>(true);
  protected readonly errorMessage = signal<string>('');
  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly hoveredCategoryId = signal<string | null>(null);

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

  protected readonly donutSegments = computed<DonutSegment[]>(() => {
    const data = this.summary();
    if (!data || data.totalDocuments <= 0) return [];
    const circumference = 2 * Math.PI * 52;
    let accumulated = 0;

    return data.documentsByCategory
      .filter((c) => c.count > 0)
      .map((cat) => {
        const fraction = cat.count / data.totalDocuments;
        const arcLen = fraction * circumference;
        const segment: DonutSegment = {
          categoryId: cat.categoryId,
          name: cat.name,
          color: cat.color,
          count: cat.count,
          percentage: Math.round(fraction * 100),
          dashArray: `${arcLen} ${circumference - arcLen}`,
          dashOffset: -accumulated,
        };
        accumulated += arcLen;
        return segment;
      });
  });

  protected readonly hoveredSegment = computed(() => {
    const id = this.hoveredCategoryId();
    if (!id) return null;
    return this.donutSegments().find((s) => s.categoryId === id) ?? null;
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

  protected openCategoryFilter(categoryId: string): void {
    void this.router.navigate(['/documents'], { queryParams: { category: categoryId } });
  }

  protected goToUpload(): void {
    void this.router.navigate(['/documents/upload']);
  }
}
