import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="rounded-card border border-ink-200 bg-white shadow-card transition-colors duration-150 dark:border-white/10 dark:bg-[#0F1629]"
      [class.p-6]="padding() === 'md'"
      [class.p-4]="padding() === 'sm'"
    >
      <ng-content />
    </div>
  `,
})
export class CardComponent {
  readonly padding = input<'none' | 'sm' | 'md'>('md');
}
