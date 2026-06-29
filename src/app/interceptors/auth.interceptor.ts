import {
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  catchError,
  filter,
  map,
  Observable,
  take,
  throwError,
} from 'rxjs';
import { AuthService, LoginResponse } from '../services/auth.service';
import { TokenService } from '../services/token.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<LoginResponse | null>(null);

export const SKIP_AUTH = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn,
): Observable<HttpEvent<any>> => {
  const tokenService = inject(TokenService);
  const authService = inject(AuthService);
  const router = inject(Router);

  const accessToken = tokenService.getAccessToken();

  let authReq = req;
  // Clone the request and add the Authorization header if token exists
  if (accessToken) {
    authReq = req.clone({
      headers: req.headers.append('authorization', `Bearer ${accessToken}`),
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        if (req.context.get(SKIP_AUTH)) return throwError(() => error);
        if (error.error?.code === 'ACCOUNT_DELETED') {
          authService.logout();
          return throwError(() => error);
        }
        return handle401Error(authReq, next, authService, tokenService, router);
      } else if (error.status === 403) {
        router.navigate(['/']);
      }
      return throwError(() => error);
    }),
  );
};

function handle401Error(
  req: any,
  next: any,
  authService: AuthService,
  tokenService: TokenService,
  router: Router,
): Observable<HttpEvent<any>> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshToken().pipe(
      map((response: LoginResponse) => {
        isRefreshing = false;
        tokenService.setTokens(response.token, response.refreshToken);
        refreshTokenSubject.next(response);

        globalThis.location.reload();

        return next(req);
      }),
      catchError((err: any) => {
        isRefreshing = false;
        tokenService.clear();
        authService.logout();
        return throwError(() => err);
      }),
    );
  }

  // Wait until refrehsTokenSubject has a non null token
  return refreshTokenSubject.pipe(
    filter((token) => token !== null),
    take(1),
    map((response: LoginResponse) => {
      isRefreshing = false;
      tokenService.setTokens(response.token, response.refreshToken);
      refreshTokenSubject.next(response);
      return next(req);
    }),
    catchError((err) => {
      isRefreshing = false;
      tokenService.clear();
      authService.logout();
      return throwError(() => err);
    }),
  );
}
