import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  const mockUser: User = {
    id: 'u1',
    name: 'Sujal Patel',
    email: 'sujal@example.com',
    role: 'admin',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('restores session on initialize() and sets null on failure', async () => {
    const initPromise = service.initialize();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/auth/me`);
    req.flush({ success: true, data: mockUser });
    await initPromise;

    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isAuthenticated()).toBeTrue();

    const failPromise = service.initialize();
    const failReq = httpMock.expectOne(`${environment.apiBaseUrl}/auth/me`);
    failReq.flush({ success: false }, { status: 401, statusText: 'Unauthorized' });
    await failPromise;

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('updates state on login and clears state on logout', () => {
    service.login({ email: 'sujal@example.com', password: 'Password123' }).subscribe();
    const loginReq = httpMock.expectOne(`${environment.apiBaseUrl}/auth/login`);
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush({ success: true, data: mockUser });

    expect(service.currentUser()).toEqual(mockUser);

    service.logout().subscribe();
    const logoutReq = httpMock.expectOne(`${environment.apiBaseUrl}/auth/logout`);
    logoutReq.flush({ success: true, data: { loggedOut: true } });

    expect(service.currentUser()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
