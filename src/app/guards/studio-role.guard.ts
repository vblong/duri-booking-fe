import { inject } from '@angular/core';
import {
    ActivatedRouteSnapshot,
    CanActivateFn,
    Router,
    RouterStateSnapshot,
} from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { StudioRole } from '../models/studio-role-permission.model';
import { AuthService } from '../services/auth.service';
import { StudioRolePermissionService } from '../services/studio-role-permission.service';
import { StudioStore } from '../services/studio.store';

export function studioRoleGuard(permission: string): CanActivateFn {
    return async (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
        const authService = inject(AuthService);
        const studioRolePermissionService = inject(StudioRolePermissionService);
        const studioStore = inject(StudioStore);
        const router = inject(Router);
        const user = await lastValueFrom(authService.me());
        if (!user) return router.createUrlTree(['/login']);

        const studio = studioStore.getActive();
        if (user?.id === studio?.createdBy) return true;
        if (!studio)
            return router.createUrlTree(['/admin/no-studio'], {
                queryParams: { returnUrl: state.url },
            });
        const role: StudioRole =
            await studioRolePermissionService.getMyRoleInStudio(studio.id);
        const hasPermission = role.StudioRolePermissions?.some(
            (e) => e.permissionKey === permission && e.granted,
        );
        return hasPermission
            ? true
            : router.createUrlTree(['/admin/store-unauthorized']);
    };
}
