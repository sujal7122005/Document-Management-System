import { FileSizePipe } from './file-size.pipe';
import { RelativeTimePipe } from './relative-time.pipe';

describe('Shared Pipes', () => {
  describe('FileSizePipe', () => {
    const pipe = new FileSizePipe();

    it('formats bytes, KB, and MB cleanly', () => {
      expect(pipe.transform(0)).toBe('0 B');
      expect(pipe.transform(null)).toBe('0 B');
      expect(pipe.transform(512)).toBe('512 B');
      expect(pipe.transform(1024)).toBe('1 KB');
      expect(pipe.transform(1536)).toBe('1.5 KB');
      expect(pipe.transform(2 * 1024 * 1024)).toBe('2 MB');
    });
  });

  describe('RelativeTimePipe', () => {
    const pipe = new RelativeTimePipe();

    it('returns empty string for empty or invalid values', () => {
      expect(pipe.transform('')).toBe('');
      expect(pipe.transform(null)).toBe('');
      expect(pipe.transform('invalid-date')).toBe('');
    });

    it('formats recent timestamps', () => {
      const justNow = new Date(Date.now() - 10_000);
      expect(pipe.transform(justNow)).toBe('just now');

      const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000);
      expect(pipe.transform(twoHoursAgo)).toContain('hour');
    });
  });
});
