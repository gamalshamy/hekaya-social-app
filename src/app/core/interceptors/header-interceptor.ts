import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth.service';
import { catchError, throwError } from 'rxjs';

let isLoggingOut = false;

export const headerInterceptor: HttpInterceptorFn = (req, next) => {
  const authRoutes = ['/users/signin', '/users/signup'];

  const isAuthRoute = authRoutes.some((route) =>
    req.url.includes(route)
  );

  const authService = inject(AuthService);
  const token = authService.getToken();

  if (!isAuthRoute && token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (
        error.status === 401 &&
        !isAuthRoute &&
        !isLoggingOut
      ) {
        isLoggingOut = true;

        authService.logout();

        setTimeout(() => {
          isLoggingOut = false;
        }, 1000);
      }

      return throwError(() => error);
    })
  );
};