import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { NotificationService } from './notification.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  http = inject(HttpClient);
  notification = inject(NotificationService);
  router = inject(Router);
  user$ = new BehaviorSubject<any>(null);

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
          // this.sessionUserStore.updateUser({
          //   available_coins: me?.available_coins,
          //   email: me?.email,
          //   free_coins: me?.free_coins,
          //   isLoggedIn: true,
          //   token: this.sessionUserStore.user.token(),
          //   role: me?.role,
          //   lastFreeCoinsAdded: new Date(me?.lastFreeCoinsAdded ?? new Date()),
          // });
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          // this.sessionUserStore.logoutSession();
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

          this.router.navigate(['/admin']);
        }
      }),
      catchError(() => {
        this.notification.showWarnResponse('Wrong email or password');
        return of(false);
      })
    );
  }

  register(registerPayload: any) {
    return this.http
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
      );
  }

  logout() {
    localStorage.removeItem('token'); // Remove the token
    localStorage.removeItem('user');
    this.user$.next(null);
    // this.sessionUserStore.logoutSession();
  }

  onTokenExpired() {
    this.logout();
  }
}
