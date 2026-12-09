import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Loader2, LucideAngularModule } from 'lucide-angular';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-busy]="loading() ? 'true' : null"
      [class]="buttonClasses()"
    >
      @if (loading()) {
        <lucide-icon [img]="loaderIcon" [size]="16" [strokeWidth]="1.75" class="animate-spin" />
      }
      <ng-content />
    </button>
  `,
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string>('');

  protected readonly loaderIcon = Loader2;

  protected readonly buttonClasses = computed(() => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-button font-medium transition-all duration-150 ease-out focus-visible:outline-none focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-55 select-none whitespace-nowrap';

    const sizeClass =
      this.size() === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm';

    const widthClass = this.fullWidth() ? 'w-full' : '';

    const variantMap: Record<ButtonVariant, string> = {
      primary:
        'bg-cobalt-600 text-white hover:bg-cobalt-700 active:bg-cobalt-700 shadow-card',
      secondary:
        'bg-white text-ink-900 border border-ink-200 hover:bg-ink-50 hover:border-ink-300 shadow-card dark:bg-[#151D35] dark:text-ink-100 dark:border-white/15 dark:hover:bg-[#1C2644]',
      ghost:
        'bg-transparent text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white',
      danger: 'bg-danger text-white hover:opacity-95 shadow-card',
    };

    return `${base} ${sizeClass} ${widthClass} ${variantMap[this.variant()]}`.trim();
  });
}
