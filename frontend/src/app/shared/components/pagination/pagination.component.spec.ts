import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  let fixture: ComponentFixture<PaginationComponent>;
  let component: PaginationComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponent);
    component = fixture.componentInstance;
  });

  it('computes range labels, windowed pages, and emits page/limit changes', () => {
    fixture.componentRef.setInput('page', 2);
    fixture.componentRef.setInput('limit', 10);
    fixture.componentRef.setInput('total', 95);
    fixture.componentRef.setInput('totalPages', 10);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('11–20');
    expect(text).toContain('95');

    const pageSpy = spyOn(component.pageChange, 'emit');
    const limitSpy = spyOn(component.limitChange, 'emit');

    const cmp = component as unknown as {
      visiblePages: () => (number | 'ellipsis')[];
      goToPage: (p: number) => void;
      onLimitChange: (e: Event) => void;
    };

    expect(cmp.visiblePages()).toEqual([1, 2, 3, 'ellipsis', 10]);

    cmp.goToPage(3);
    expect(pageSpy).toHaveBeenCalledWith(3);

    cmp.onLimitChange({ target: { value: '20' } } as unknown as Event);
    expect(limitSpy).toHaveBeenCalledWith(20);
  });
});
