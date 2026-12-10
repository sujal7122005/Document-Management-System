import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (variant()) {
      @case ('stat') {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          @for (item of rowsArray(); track item) {
            <div class="rounded-card border border-ink-200 bg-white p-5 shadow-card dark:border-white/10 dark:bg-[#0F1629]">
              <div class="flex items-start justify-between">
                <div class="space-y-3">
                  <div class="dms-skeleton h-3.5 w-24 rounded"></div>
                  <div class="dms-skeleton h-8 w-20 rounded"></div>
                </div>
                <div class="dms-skeleton h-10 w-10 rounded-lg"></div>
              </div>
            </div>
          }
        </div>
      }
      @case ('table') {
        <div class="overflow-hidden rounded-card border border-ink-200 bg-white shadow-card dark:border-white/10 dark:bg-[#0F1629]">
          <div class="border-b border-ink-200 bg-ink-100 px-4 py-3 dark:border-white/10 dark:bg-[#151D35]">
            <div class="dms-skeleton h-3.5 w-48 rounded"></div>
          </div>
          <div class="divide-y divide-ink-200 dark:divide-white/10">
            @for (row of rowsArray(); track row) {
              <div class="flex items-center gap-4 px-4 py-3.5">
                <div class="dms-skeleton h-9 w-9 shrink-0 rounded-lg"></div>
                <div class="flex-1 space-y-2">
                  <div class="dms-skeleton h-3.5 w-2/5 rounded"></div>
                  <div class="dms-skeleton h-3 w-3/5 rounded"></div>
                </div>
                <div class="dms-skeleton hidden h-6 w-20 rounded-full sm:block"></div>
                <div class="dms-skeleton hidden h-4 w-16 rounded md:block"></div>
              </div>
            }
          </div>
        </div>
      }
      @case ('detail') {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div class="rounded-card border border-ink-200 bg-white p-6 shadow-card dark:border-white/10 dark:bg-[#0F1629] lg:col-span-2">
            <div class="dms-skeleton mb-4 h-6 w-48 rounded"></div>
            <div class="dms-skeleton h-80 w-full rounded-lg"></div>
          </div>
          <div class="space-y-4 rounded-card border border-ink-200 bg-white p-6 shadow-card dark:border-white/10 dark:bg-[#0F1629]">
            <div class="dms-skeleton h-5 w-32 rounded"></div>
            <div class="dms-skeleton h-4 w-full rounded"></div>
            <div class="dms-skeleton h-4 w-4/5 rounded"></div>
            <div class="dms-skeleton h-4 w-3/4 rounded"></div>
          </div>
        </div>
      }
      @default {
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (row of rowsArray(); track row) {
            <div class="rounded-card border border-ink-200 bg-white p-4 shadow-card dark:border-white/10 dark:bg-[#0F1629]">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-2.5">
                  <div class="dms-skeleton h-3 w-3 rounded-full"></div>
                  <div class="dms-skeleton h-4 w-28 rounded"></div>
                </div>
                <div class="dms-skeleton h-5 w-14 rounded-full"></div>
              </div>
              <div class="mt-3 space-y-2">
                <div class="dms-skeleton h-3 w-full rounded"></div>
                <div class="dms-skeleton h-3 w-3/4 rounded"></div>
              </div>
            </div>
          }
        </div>
      }
    }
  `,
})
export class SkeletonComponent {
  readonly variant = input<'stat' | 'table' | 'detail' | 'card'>('table');
  readonly count = input<number>(4);

  protected readonly rowsArray = computed(() =>
    Array.from({ length: Math.max(1, this.count()) }, (_, idx) => idx),
  );
}
