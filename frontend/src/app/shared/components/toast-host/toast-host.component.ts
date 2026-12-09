import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AlertCircle, CheckCircle2, Info, LucideAngularModule, X } from 'lucide-angular';
import { ToastService, ToastVariant } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-host',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2.5"
      aria-live="polite"
      aria-atomic="false"
    >
      @for (toast of toastService.items(); track toast.id) {
        <div
          [class]="toastClasses(toast.variant)"
          role="status"
        >
          <div
            class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center"
            [class.text-success]="toast.variant === 'success'"
            [class.text-danger]="toast.variant === 'error'"
            [class.text-info]="toast.variant === 'info'"
          >
            <lucide-icon [img]="iconFor(toast.variant)" [size]="18" [strokeWidth]="1.75" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-ink-900 dark:text-white">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="mt-0.5 text-xs text-ink-600 dark:text-ink-300">{{ toast.message }}</p>
            }
          </div>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
            class="rounded p-1 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus dark:hover:bg-white/10 dark:hover:text-white"
          >
            <lucide-icon [img]="closeIcon" [size]="15" [strokeWidth]="1.75" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  protected readonly toastService = inject(ToastService);
  protected readonly closeIcon = X;

  protected toastClasses(variant: ToastVariant): string {
    const base =
      'pointer-events-auto flex items-start gap-3 rounded-card border bg-white p-4 shadow-popover transition-all duration-200 dark:bg-[#0F1629]';
    if (variant === 'success') return `${base} border-success/30`;
    if (variant === 'error') return `${base} border-danger/30`;
    return `${base} border-info/30`;
  }

  protected iconFor(variant: ToastVariant) {
    if (variant === 'success') return CheckCircle2;
    if (variant === 'error') return AlertCircle;
    return Info;
  }
}
