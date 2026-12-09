import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FileText, FolderKanban, HardDrive, Upload } from 'lucide-angular';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [PageHeaderComponent, StatCardComponent, CardComponent, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      title="Dashboard"
      subtitle="Overview of your document workspace."
    />

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <app-stat-card label="Total documents" [value]="0" [icon]="fileIcon" hint="Ready for Task 10 API" />
      <app-stat-card label="Uploaded this month" [value]="0" [icon]="uploadIcon" />
      <app-stat-card label="Categories" [value]="5" [icon]="folderIcon" />
      <app-stat-card label="Storage used" value="0 B" [icon]="driveIcon" />
    </div>

    <div class="mt-6">
      <app-card>
        <div class="flex items-center justify-between">
          <h2 class="font-display text-base font-semibold text-ink-900">Workspace status</h2>
          <app-badge variant="saffron">Preview shell</app-badge>
        </div>
        <p class="mt-2 text-sm text-ink-600">
          Spreadme DMS shell and design system are initialized. API integration will be connected in Tasks 7–10.
        </p>
      </app-card>
    </div>
  `,
})
export class DashboardComponent {
  protected readonly fileIcon = FileText;
  protected readonly uploadIcon = Upload;
  protected readonly folderIcon = FolderKanban;
  protected readonly driveIcon = HardDrive;
}
