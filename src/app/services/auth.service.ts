import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, lastValueFrom, map, of, tap } from 'rxjs';
import { User } from '../models/user.model';
import { NotificationService } from './notification.service';
import { SystemService } from './system.service';
import { TokenService } from './token.service';
import { SKIP_AUTH } from '../interceptors/auth.interceptor';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

export type LoginResponse = {
  token: string;
  refreshToken: string;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly systemService = inject(SystemService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  user$ = new BehaviorSubject<User | null>(null);

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    // Optionally: Verify the token (e.g., check expiration)
    return !!token;
  }

  me(skipInterceptor: boolean = false) {
    const headers = skipInterceptor
      ? {
        context: new HttpContext().set(SKIP_AUTH, true),
      }
      : {};

    return this.http.get('me', headers).pipe(
      map((me: any) => {
        if (me?.message?.includes('Invalid token')) return null;
        return me;
      }),
      tap((me: any) => {
        if (me) {
          this.tokenService.setUser(JSON.stringify(me));
          this.user$.next(me);
        }
      }),
    );
  }

  login(loginPayload: any) {
    return this.http.post<LoginResponse>('login', { ...loginPayload }).pipe(
      tap((result: LoginResponse) => {
        this.tokenService.setTokens(result.token, result.refreshToken);
      }),
      catchError(() => {
        this.notification.showWarnResponse('Wrong email or password');
        return of(false);
      }),
    );
  }

  loginPromise(loginPayload: { email: string; password: string }) {
    return lastValueFrom(
      this.http
        .post<LoginResponse>('login', loginPayload, {
          withCredentials: true,
        })
        .pipe(
          tap((result: LoginResponse) => {
            this.tokenService.setTokens(result.token, result.refreshToken);
          }),
        ),
    );
  }

  register(registerPayload: any) {
    return lastValueFrom(
      this.http.post('register', {
        ...registerPayload,
        role: 'customer',
        language: this.transloco.getActiveLang(),
      }),
    );
  }

  changePassword(payload: { oldPassword: string; newPassword: string }) {
    return lastValueFrom(this.http.post('change-pwd', payload));
  }

  logout(redirect: boolean = true) {
    this.tokenService.clear();
    this.user$.next(null);
    this.systemService.resetAllStore();
    localStorage.removeItem('activeStudioId');
    if (redirect) this.router.navigate(['/login']);
  }

  onTokenExpired() {
    this.logout();
  }

  resetPassword(
    payload: {
      email: string;
      token: string;
      newPassword: string;
    },
    step = 1,
  ) {
    if (step === 1)
      return lastValueFrom(this.http.post('user/forget-pwd', payload));
    return lastValueFrom(this.http.post('user/forget-pwd/verify', payload));
  }

  resetRandomPassword(userId: string) {
    return lastValueFrom(this.http.post('user/pwd/set-random', { userId }));
  }

  verifyEmail(payload: { email: string; token: string }): Promise<User> {
    return lastValueFrom(this.http.post<User>('user/email/verify', payload));
  }

  refreshToken() {
    const refreshToken = this.tokenService.getRefreshToken() ?? 'a';
    const user = this.tokenService.getUser() ?? { id: '0' };

    return this.http.post<LoginResponse>(
      'user/auth/refresh',
      {
        refreshToken,
        user,
      },
      {
        withCredentials: true,
      },
    );
  }
}
