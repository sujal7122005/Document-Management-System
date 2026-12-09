import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FileQuestion, LucideAngularModule } from 'lucide-angular';
import { ButtonComponent } from '../../shared/components/button/button.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cobalt-50 text-cobalt-600">
        <lucide-icon [img]="notFoundIcon" [size]="28" [strokeWidth]="1.75" />
      </div>
      <h1 class="font-display text-2xl font-bold text-ink-900 dark:text-white">Page not found</h1>
      <p class="mt-2 max-w-md text-sm text-ink-500 dark:text-ink-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <div class="mt-6">
        <a routerLink="/dashboard">
          <app-button variant="primary">Back to Dashboard</app-button>
        </a>
      </div>
    </div>
  `,
})
export class NotFoundComponent {
  protected readonly notFoundIcon = FileQuestion;
}
