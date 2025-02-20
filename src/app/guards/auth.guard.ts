import { inject, Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { catchError, Observable, of, tap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  authService = inject(AuthService);
  notification = inject(NotificationService);
  router = inject(Router);

  canActivate(): boolean | Observable<boolean> {
    return this.authService.me().pipe(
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
