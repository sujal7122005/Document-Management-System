import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'saffron' | 'neutral';

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      [class]="badgeClasses()"
      [style.color]="customColor() || null"
      [style.background-color]="customBg() || null"
      [style.border-color]="customBorder() || null"
    >
      @if (dot() && customColor()) {
        <span
          class="h-1.5 w-1.5 shrink-0 rounded-full"
          [style.background-color]="customColor()"
        ></span>
      }
      <ng-content />
    </span>
  `,
})
export class BadgeComponent {
  readonly variant = input<BadgeVariant>('neutral');
  readonly color = input<string | undefined>(undefined);
  readonly dot = input<boolean>(false);

  protected readonly customColor = computed(() => {
    const hex = this.color();
    return hex && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : null;
  });

  protected readonly customBg = computed(() => {
    const hex = this.customColor();
    return hex ? `${hex}1F` : null; // ~12% opacity
  });

  protected readonly customBorder = computed(() => {
    const hex = this.customColor();
    return hex ? `${hex}3D` : null; // ~24% opacity
  });

  protected readonly badgeClasses = computed(() => {
    const base =
      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap';
    if (this.customColor()) {
      return base;
    }
    const variants: Record<BadgeVariant, string> = {
      success: 'border-success/25 bg-success-bg text-success',
      warning: 'border-warning/25 bg-warning-bg text-warning',
      danger: 'border-danger/25 bg-danger-bg text-danger',
      info: 'border-info/25 bg-info-bg text-info',
      saffron: 'border-saffron-500/30 bg-saffron-100 text-saffron-700',
      neutral: 'border-ink-200 bg-ink-100 text-ink-600',
    };
    return `${base} ${variants[this.variant()]}`;
  });
}
