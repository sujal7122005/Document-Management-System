import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';
import { ButtonComponent } from '../button/button.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex flex-col items-center justify-center rounded-card border border-dashed border-ink-200 bg-white px-6 py-12 text-center dark:border-white/15 dark:bg-[#0F1629]"
    >
      <div
        class="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt-600 dark:bg-cobalt-500/15 dark:text-cobalt-300"
      >
        <lucide-icon [img]="icon()" [size]="24" [strokeWidth]="1.75" />
      </div>
      <h3 class="font-display text-base font-semibold text-ink-900 dark:text-white">{{ title() }}</h3>
      <p class="mt-1.5 max-w-md text-sm text-ink-500 dark:text-ink-400">{{ description() }}</p>
      @if (actionLabel()) {
        <div class="mt-5">
          <app-button variant="primary" (click)="action.emit()">
            {{ actionLabel() }}
          </app-button>
        </div>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input.required<LucideIconData>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}
