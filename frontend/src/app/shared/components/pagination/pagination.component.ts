import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-col gap-3 border-t border-ink-200 px-4 py-3 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex flex-wrap items-center gap-3 text-[13px] text-ink-500 dark:text-ink-400">
        <span class="tabular-nums">
          Showing <strong class="font-medium text-ink-900 dark:text-white">{{ rangeStart() }}</strong>–<strong
            class="font-medium text-ink-900 dark:text-white"
            >{{ rangeEnd() }}</strong
          >
          of <strong class="font-medium text-ink-900 dark:text-white">{{ total() }}</strong>
        </span>

        <label class="flex items-center gap-1.5 text-[13px] text-ink-500 dark:text-ink-400">
          <span>Rows:</span>
          <select
            [value]="limit()"
            (change)="onLimitChange($event)"
            aria-label="Rows per page"
            class="h-8 rounded-button border border-ink-200 bg-white px-2 text-[13px] text-ink-900 focus:border-cobalt-500 focus:outline-none focus:shadow-focus dark:border-white/15 dark:bg-[#0B1020] dark:text-ink-100"
          >
            @for (size of pageSizeOptions(); track size) {
              <option [value]="size">{{ size }}</option>
            }
          </select>
        </label>
      </div>

      <nav class="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          [disabled]="page() <= 1"
          (click)="goToPage(page() - 1)"
          aria-label="Previous page"
          class="inline-flex h-8 items-center gap-1 rounded-button border border-ink-200 bg-white px-2.5 text-[13px] font-medium text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-45"
        >
          <lucide-icon [img]="prevIcon" [size]="15" [strokeWidth]="1.75" />
          <span class="hidden sm:inline">Prev</span>
        </button>

        @for (item of visiblePages(); track $index) {
          @if (item === 'ellipsis') {
            <span class="px-1.5 text-xs text-ink-400" aria-hidden="true">…</span>
          } @else {
            <button
              type="button"
              (click)="goToPage(item)"
              [attr.aria-current]="item === page() ? 'page' : null"
              class="inline-flex h-8 min-w-[32px] items-center justify-center rounded-button px-2 text-[13px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:shadow-focus"
              [class.bg-cobalt-600]="item === page()"
              [class.text-white]="item === page()"
              [class.border]="item !== page()"
              [class.border-ink-200]="item !== page()"
              [class.bg-white]="item !== page()"
              [class.text-ink-700]="item !== page()"
              [class.hover:bg-ink-50]="item !== page()"
            >
              {{ item }}
            </button>
          }
        }

        <button
          type="button"
          [disabled]="page() >= totalPages()"
          (click)="goToPage(page() + 1)"
          aria-label="Next page"
          class="inline-flex h-8 items-center gap-1 rounded-button border border-ink-200 bg-white px-2.5 text-[13px] font-medium text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-45"
        >
          <span class="hidden sm:inline">Next</span>
          <lucide-icon [img]="nextIcon" [size]="15" [strokeWidth]="1.75" />
        </button>
      </nav>
    </div>
  `,
})
export class PaginationComponent {
  readonly page = input<number>(1);
  readonly limit = input<number>(10);
  readonly total = input<number>(0);
  readonly totalPages = input<number>(1);
  readonly pageSizeOptions = input<number[]>([10, 20, 50]);

  readonly pageChange = output<number>();
  readonly limitChange = output<number>();

  protected readonly prevIcon = ChevronLeft;
  protected readonly nextIcon = ChevronRight;

  protected readonly rangeStart = computed(() => {
    if (this.total() === 0) return 0;
    return (this.page() - 1) * this.limit() + 1;
  });

  protected readonly rangeEnd = computed(() => {
    return Math.min(this.page() * this.limit(), this.total());
  });

  protected readonly visiblePages = computed<(number | 'ellipsis')[]>(() => {
    const total = Math.max(1, this.totalPages());
    const current = Math.min(Math.max(1, this.page()), total);
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) pages.push('ellipsis');
    for (let p = start; p <= end; p++) pages.push(p);
    if (end < total - 1) pages.push('ellipsis');
    pages.push(total);
    return pages;
  });

  protected goToPage(target: number): void {
    const max = Math.max(1, this.totalPages());
    if (target >= 1 && target <= max && target !== this.page()) {
      this.pageChange.emit(target);
    }
  }

  protected onLimitChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (value > 0 && value !== this.limit()) {
      this.limitChange.emit(value);
    }
  }
}
