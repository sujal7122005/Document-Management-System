import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const isAuthEndpoint = req.url.includes('/auth/');
        if (error.status === 401 && !isAuthEndpoint) {
          authService.clearSession();
          const currentUrl = router.url;
          if (!currentUrl.startsWith('/login') && !currentUrl.startsWith('/register')) {
            void router.navigate(['/login'], {
              queryParams: currentUrl && currentUrl !== '/' ? { returnUrl: currentUrl } : undefined,
            });
          }
        } else if (error.status === 0 || error.status >= 500) {
          if (!req.url.endsWith('/auth/me')) {
            toastService.error(
              'Something went wrong',
              error.status === 0
                ? 'Unable to reach the server. Check your connection.'
                : 'A server error occurred. Please try again.',
            );
          }
        }
      }
      return throwError(() => error);
    }),
  );
};
