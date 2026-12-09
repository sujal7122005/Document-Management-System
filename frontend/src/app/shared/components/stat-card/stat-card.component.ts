import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rounded-card border border-ink-200 bg-white p-5 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-cobalt-300 dark:border-white/10 dark:bg-[#0F1629] dark:hover:border-cobalt-500/40"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <p class="text-[13px] font-medium text-ink-500 dark:text-ink-400">{{ label() }}</p>
          <p class="mt-2 font-display text-[30px] font-bold leading-none tracking-tight text-ink-900 tabular-nums dark:text-white">
            {{ value() }}
          </p>
          @if (hint()) {
            <p class="mt-2 text-xs text-ink-500 dark:text-ink-400">{{ hint() }}</p>
          }
        </div>
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300">
          <lucide-icon [img]="icon()" [size]="20" [strokeWidth]="1.75" />
        </div>
      </div>
    </div>
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input.required<LucideIconData>();
  readonly hint = input<string>('');
}
