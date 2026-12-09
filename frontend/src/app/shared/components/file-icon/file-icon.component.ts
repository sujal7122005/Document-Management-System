import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  File as FileGenericIcon,
  FileImage,
  FileSpreadsheet,
  FileText,
  LucideAngularModule,
} from 'lucide-angular';
import { getFileVisualGroup } from '../../utils/file-validation';

@Component({
  selector: 'app-file-icon',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex shrink-0 items-center justify-center rounded-lg"
      [class]="containerClasses()"
      [style.color]="iconColor()"
      [style.background-color]="bgColor()"
      aria-hidden="true"
    >
      <lucide-icon [img]="iconData()" [size]="iconSize()" [strokeWidth]="1.75" />
    </div>
  `,
})
export class FileIconComponent {
  readonly extension = input<string>('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  private readonly group = computed(() => getFileVisualGroup(this.extension()));

  protected readonly iconColor = computed(() => {
    switch (this.group()) {
      case 'pdf':
        return '#C0392B';
      case 'word':
        return '#2B5797';
      case 'excel':
        return '#1D6F42';
      case 'image':
        return '#7A4FBF';
      default:
        return '#4D576A';
    }
  });

  protected readonly bgColor = computed(() => `${this.iconColor()}1A`);

  protected readonly iconData = computed(() => {
    switch (this.group()) {
      case 'excel':
        return FileSpreadsheet;
      case 'image':
        return FileImage;
      case 'pdf':
      case 'word':
        return FileText;
      default:
        return FileGenericIcon;
    }
  });

  protected readonly containerClasses = computed(() => {
    if (this.size() === 'sm') return 'h-8 w-8';
    if (this.size() === 'lg') return 'h-14 w-14';
    return 'h-10 w-10';
  });

  protected readonly iconSize = computed(() => {
    if (this.size() === 'sm') return 16;
    if (this.size() === 'lg') return 26;
    return 20;
  });
}
