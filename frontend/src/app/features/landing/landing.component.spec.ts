import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LandingComponent } from './landing.component';

describe('LandingComponent', () => {
  let fixture: ComponentFixture<LandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LandingComponent);
    fixture.detectChanges();
  });

  it('renders clear Sign in and Create account links to /login and /register', () => {
    const el = fixture.nativeElement as HTMLElement;
    const links = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(links).toContain('/login');
    expect(links).toContain('/register');
  });

  it('renders the VaultFlow brand logo SVG matching the favicon emblem', () => {
    const el = fixture.nativeElement as HTMLElement;
    const logoSvgs = el.querySelectorAll('app-brand-logo svg');
    expect(logoSvgs.length).toBeGreaterThanOrEqual(2);
    expect(logoSvgs[0].querySelector('circle[fill="#8FAEFC"]')).not.toBeNull();
  });

  it('switches interactive workspace showcase tabs cleanly', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.length).toBe(3);

    tabs[1].click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Multi-sheet inline spreadsheet preview');

    tabs[2].click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Document Uploaded & SHA-256 Verified');
  });
});
