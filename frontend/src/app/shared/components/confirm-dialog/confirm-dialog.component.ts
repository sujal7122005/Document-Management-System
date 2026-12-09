import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AlertTriangle, LucideAngularModule } from 'lucide-angular';
import { ButtonComponent } from '../button/button.component';

export interface ConfirmDialogData {
  title: string;
  message: string;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-md rounded-modal border border-ink-200 bg-white p-6 shadow-popover dark:border-white/10 dark:bg-[#0F1629]">
      <div class="flex items-start gap-4">
        <div
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
          [class.bg-danger-bg]="data.variant !== 'primary'"
          [class.text-danger]="data.variant !== 'primary'"
          [class.bg-cobalt-50]="data.variant === 'primary'"
          [class.text-cobalt-600]="data.variant === 'primary'"
        >
          <lucide-icon [img]="alertIcon" [size]="20" [strokeWidth]="1.75" />
        </div>
        <div class="min-w-0 flex-1">
          <h2 class="font-display text-lg font-semibold text-ink-900 dark:text-white">{{ data.title }}</h2>
          <p class="mt-1.5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
            {{ data.message }}
          </p>
          @if (data.itemName) {
            <p class="mt-2 truncate rounded-lg border border-ink-200 bg-ink-50 px-3 py-2 text-sm font-medium text-ink-900 dark:border-white/10 dark:bg-[#0B1020] dark:text-white">
              {{ data.itemName }}
            </p>
          }
        </div>
      </div>

      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <app-button variant="secondary" (click)="close(false)">
          {{ data.cancelLabel || 'Cancel' }}
        </app-button>
        <app-button
          [variant]="data.variant === 'primary' ? 'primary' : 'danger'"
          (click)="close(true)"
        >
          {{ data.confirmLabel || 'Delete' }}
        </app-button>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  protected readonly dialogRef = inject(DialogRef<boolean>);
  protected readonly data = inject<ConfirmDialogData>(DIALOG_DATA);
  protected readonly alertIcon = AlertTriangle;

  protected close(confirmed: boolean): void {
    this.dialogRef.close(confirmed);
  }
}
