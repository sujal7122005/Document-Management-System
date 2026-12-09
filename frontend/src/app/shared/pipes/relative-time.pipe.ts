import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'relativeTime',
  standalone: true,
})
export class RelativeTimePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
    const absSeconds = Math.abs(diffSeconds);

    if (absSeconds < 45) return 'just now';
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

    const minutes = Math.round(diffSeconds / 60);
    if (Math.abs(minutes) < 60) return rtf.format(minutes, 'minute');

    const hours = Math.round(diffSeconds / 3600);
    if (Math.abs(hours) < 24) return rtf.format(hours, 'hour');

    const days = Math.round(diffSeconds / 86400);
    if (Math.abs(days) < 30) return rtf.format(days, 'day');

    const months = Math.round(diffSeconds / (86400 * 30));
    if (Math.abs(months) < 12) return rtf.format(months, 'month');

    const years = Math.round(diffSeconds / (86400 * 365));
    return rtf.format(years, 'year');
  }
}
