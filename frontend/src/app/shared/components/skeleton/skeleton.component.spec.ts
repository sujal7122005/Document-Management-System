import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonComponent } from './skeleton.component';

describe('SkeletonComponent', () => {
  let fixture: ComponentFixture<SkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonComponent);
  });

  it('renders dark-mode and light-mode surface classes across variants', () => {
    for (const variant of ['stat', 'table', 'detail', 'card'] as const) {
      fixture.componentRef.setInput('variant', variant);
      fixture.detectChanges();
      const html = (fixture.nativeElement as HTMLElement).innerHTML;
      expect(html).toContain('bg-white');
      expect(html).toContain('dark:bg-[#0F1629]');
      expect(html).toContain('dms-skeleton');
    }
  });
});
