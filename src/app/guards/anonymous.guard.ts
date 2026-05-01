import { inject, Injectable } from '@angular/core';
import {
    ActivatedRoute,
    ActivatedRouteSnapshot,
    CanActivate,
    Params,
    Router,
    RouterStateSnapshot,
} from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import {
    firstValueFrom,
    lastValueFrom,
    map,
    Observable,
    of,
    switchMap,
    take,
    takeLast,
    tap,
} from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

@Injectable({
    providedIn: 'root',
})
export class AnonymOrSameLoggedInGuard implements CanActivate {
    private readonly authService = inject(AuthService);
    private readonly notification = inject(NotificationService);
    private readonly router = inject(Router);
    private readonly transloco = inject(TranslocoService);

    canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot,
    ): boolean | Observable<boolean> {
        const authenticated = this.authService.isAuthenticated();

        if (Object.keys(route.queryParams).length === 0) return true;

        if (authenticated) {
            return this.authService.me(true).pipe(
                switchMap((user: any) => {
                    if (user) {
                        return this.transloco
                            .selectTranslate('Common.Error.Forbidden')
                            .pipe(
                                take(1),
                                map(() => {
                                    this.notification.showForbiddenError();
                                    this.router.navigate(['/user-profile']);
                                    return false;
                                }),
                            );
                    }
                    return of(true);
                }),
            );
        }
        return true;
    }
}
