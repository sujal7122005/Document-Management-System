import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';
import { guestGuard } from './guest.guard';

describe('Route Guards', () => {
  const isAuthSignal = signal(false);

  beforeEach(() => {
    isAuthSignal.set(false);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: isAuthSignal.asReadonly(),
          },
        },
      ],
    });
  });

  it('authGuard redirects unauthenticated users to /login with returnUrl', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/documents' } as RouterStateSnapshot),
    );
    expect(result instanceof UrlTree).toBeTrue();
    expect((result as UrlTree).toString()).toBe('/login?returnUrl=%2Fdocuments');

    isAuthSignal.set(true);
    const allowed = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/documents' } as RouterStateSnapshot),
    );
    expect(allowed).toBeTrue();
  });

  it('guestGuard redirects authenticated users to /dashboard', () => {
    const allowed = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, { url: '/login' } as RouterStateSnapshot),
    );
    expect(allowed).toBeTrue();

    isAuthSignal.set(true);
    const redirected = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, { url: '/login' } as RouterStateSnapshot),
    );
    expect(redirected instanceof UrlTree).toBeTrue();
    expect((redirected as UrlTree).toString()).toBe('/dashboard');
  });
});
