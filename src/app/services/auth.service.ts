import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, lastValueFrom, map, of, tap } from 'rxjs';
import { User } from '../models/user.model';
import { NotificationService } from './notification.service';
import { SystemService } from './system.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly notification = inject(NotificationService);
  private readonly systemService = inject(SystemService);

  user$ = new BehaviorSubject<User | null>(null);

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    // Optionally: Verify the token (e.g., check expiration)
    return !!token;
  }

  me() {
    return this.http.get('me', {}).pipe(
      map((me: any) => {
        if (me?.message?.includes('Invalid token')) return null;
        return me;
      }),
      tap((me: any) => {
        if (me) {
          localStorage.setItem('user', JSON.stringify(me));
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
        this.user$.next(me);
      })
    );
  }

  login(loginPayload: any) {
    return this.http.post('login', { ...loginPayload }).pipe(
      tap((result: any) => {
        if (result?.token) {
          localStorage.setItem('token', result?.token);
        }
      }),
      catchError(() => {
        this.notification.showWarnResponse('Wrong email or password');
        return of(false);
      })
    );
  }

  loginPromise(loginPayload: { email: string; password: string }) {
    return lastValueFrom(
      this.http.post('login', loginPayload).pipe(
        tap((result: any) => {
          if (result?.token) {
            localStorage.setItem('token', result?.token);
          }
        })
      )
    );
  }

  register(registerPayload: any) {
    return lastValueFrom(
      this.http
        .post('register', {
          ...registerPayload,
          role: 'customer',
        })
        .pipe(
          catchError((err: any) => {
            if (err?.error?.error) {
              this.notification.showWarnResponse(err?.error?.error);
            } else {
              this.notification.showHttpErrorResponse(err);
            }
            return of(false);
          })
        )
    );
  }

  changePassword(payload: { oldPassword: string; newPassword: string }) {
    return lastValueFrom(this.http.post('change-pwd', payload));
  }

  logout() {
    localStorage.removeItem('token'); // Remove the token
    localStorage.removeItem('user');
    this.user$.next(null);
    this.systemService.resetAllStore();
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
    step = 1
  ) {
    if (step === 1)
      return lastValueFrom(this.http.post('user/forget-pwd', payload));
    return lastValueFrom(this.http.post('user/forget-pwd/verify', payload));
  }

  verifyEmail(payload: { email: string; token: string }): Promise<User> {
    return lastValueFrom(this.http.post<User>('user/email/verify', payload));
  }
}
