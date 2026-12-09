import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-card border border-ink-200 bg-white p-5 shadow-card">
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <p class="text-[13px] font-medium text-ink-500">{{ label() }}</p>
          <p class="mt-2 font-display text-[30px] font-bold leading-none tracking-tight text-ink-900 tabular-nums">
            {{ value() }}
          </p>
          @if (hint()) {
            <p class="mt-2 text-xs text-ink-500">{{ hint() }}</p>
          }
        </div>
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cobalt-50 text-cobalt-600">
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
