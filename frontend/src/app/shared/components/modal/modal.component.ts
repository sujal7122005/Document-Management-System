import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-lg rounded-modal border border-ink-200 bg-white shadow-popover">
      <div class="flex items-center justify-between gap-4 border-b border-ink-200 px-6 py-4">
        <div>
          <h2 class="font-display text-lg font-semibold text-ink-900">{{ title() }}</h2>
          @if (subtitle()) {
            <p class="mt-0.5 text-xs text-ink-500">{{ subtitle() }}</p>
          }
        </div>
        <button
          type="button"
          (click)="closed.emit()"
          aria-label="Close modal"
          class="flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus"
        >
          <lucide-icon [img]="closeIcon" [size]="18" [strokeWidth]="1.75" />
        </button>
      </div>
      <div class="px-6 py-5">
        <ng-content />
      </div>
    </div>
  `,
})
export class ModalComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly closed = output<void>();

  protected readonly closeIcon = X;
}
