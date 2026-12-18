import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, shareReplay, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/refresh'];

let refreshToken$: Observable<string> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isAuthEndpoint = AUTH_ENDPOINTS.some((endpoint) => req.url.includes(endpoint));
  const token = auth.getAccessToken();
  const request =
    token && !isAuthEndpoint
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401 || isAuthEndpoint) {
        return throwError(() => error);
      }

      return refreshAndRetry(request, next, auth).pipe(
        catchError((refreshError: unknown) => {
          auth.logout();
          void router.navigate(['/login']);
          return throwError(() => refreshError);
        })
      );
    })
  );
};

function refreshAndRetry(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  auth: AuthService
): Observable<HttpEvent<unknown>> {
  if (!auth.getRefreshToken()) {
    return throwError(() => new Error('Sessão expirada.'));
  }

  if (!refreshToken$) {
    refreshToken$ = auth.refresh().pipe(
      map((res) => res.accessToken),
      finalize(() => {
        refreshToken$ = null;
      }),
      shareReplay(1)
    );
  }

  return refreshToken$.pipe(
    switchMap((newToken) =>
      next(req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } }))
    )
  );
}
