import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChevronRight, LucideAngularModule } from 'lucide-angular';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        @if (breadcrumbs().length > 0) {
          <nav aria-label="Breadcrumb" class="mb-1.5 flex items-center gap-1 text-xs text-ink-500 dark:text-ink-400">
            @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
              @if (crumb.route && !last) {
                <a
                  [routerLink]="crumb.route"
                  class="transition-colors hover:text-cobalt-600 dark:hover:text-cobalt-300 focus-visible:outline-none focus-visible:underline"
                >
                  {{ crumb.label }}
                </a>
              } @else {
                <span [class.font-medium]="last" [class.text-ink-900]="last" [class.dark:text-white]="last">
                  {{ crumb.label }}
                </span>
              }
              @if (!last) {
                <lucide-icon [img]="chevronIcon" [size]="14" [strokeWidth]="1.75" class="text-ink-400" />
              }
            }
          </nav>
        }
        <h1 class="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
          {{ title() }}
        </h1>
        @if (subtitle()) {
          <p class="mt-1 text-sm text-ink-500 dark:text-ink-400">{{ subtitle() }}</p>
        }
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly breadcrumbs = input<BreadcrumbItem[]>([]);

  protected readonly chevronIcon = ChevronRight;
}
