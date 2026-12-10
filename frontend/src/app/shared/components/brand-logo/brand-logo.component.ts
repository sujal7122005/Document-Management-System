import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextLogoGradientId = 0;

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="inline-flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="none"
        [attr.width]="size()"
        [attr.height]="size()"
        class="shrink-0 drop-shadow-[0_2px_6px_rgba(33,58,160,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            [attr.id]="gradientId"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stop-color="#3B64E8" />
            <stop offset="100%" stop-color="#14215A" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" [attr.fill]="'url(#' + gradientId + ')'" />
        <path
          d="M9.5 9.5L16 22.5L22.5 9.5"
          stroke="#FFFFFF"
          stroke-width="2.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="16" cy="9.5" r="1.75" fill="#8FAEFC" />
      </svg>

      @if (showWordmark()) {
        <span class="flex flex-col leading-none">
          <span
            class="font-display font-bold tracking-tight"
            [class]="
              darkSurface()
                ? 'text-base text-white'
                : 'text-base text-ink-900 dark:text-white'
            "
          >
            VaultFlow
          </span>
          @if (subtitle()) {
            <span
              class="mt-0.5 text-[10px] font-medium uppercase tracking-wider"
              [class]="
                darkSurface()
                  ? 'text-cobalt-300'
                  : 'text-cobalt-600 dark:text-cobalt-300'
              "
            >
              {{ subtitle() }}
            </span>
          }
        </span>
      }
    </span>
  `,
})
export class BrandLogoComponent {
  readonly size = input<number>(36);
  readonly showWordmark = input<boolean>(false);
  readonly subtitle = input<string>('Document Workspace');
  readonly darkSurface = input<boolean>(false);

  protected readonly gradientId = `vf-brand-grad-${++nextLogoGradientId}`;
}
