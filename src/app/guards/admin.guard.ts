import { inject, Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { catchError, Observable, of, tap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

@Injectable({
  providedIn: 'root',
})
export class AdminGuard implements CanActivate {
  authService = inject(AuthService);
  notification = inject(NotificationService);
  router = inject(Router);

  canActivate(): boolean | Observable<boolean> {
    return this.authService.me().pipe(
      tap((me: any) => {
        let foundAdminRole =
          me?.role === 'admin' ||
          me?.roles?.findIndex(
            (e: any) => e.detail?.name?.toLowerCase() === 'admin'
          ) > -1;
        if (!foundAdminRole) {
          this.notification.show(
            'Forbidden',
            '',
            5000,
            'vui-notification-error'
          );
          this.router.navigate(['/login']);
          return of(false);
        }
        return of(true);
      }),
      catchError((err: any) => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (
          err?.error?.message === 'Invalid tokenTokenExpiredError: jwt expired'
        ) {
          this.authService.onTokenExpired();
        } else {
          this.notification.show(
            'Login required',
            '',
            5000,
            'vui-notification-error'
          );
          this.router.navigate(['/login']);
        }
        return of(false);
      })
    );
  }
}
