import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { StudioRole } from '../models/studio-role-permission.model';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';
import { StudioStore } from './studio.store';

@Injectable({ providedIn: 'root' })
export class StudioRolePermissionService {
    private readonly authService = inject(AuthService);
    private readonly studioStore = inject(StudioStore);
    private readonly http = inject(HttpClient);
    private readonly permissionCache = new Map<string, Promise<Set<string>>>();
    private currentUserRequest?: Promise<User | null>;

    constructor() {
        this.authService.user$.subscribe((user) => {
            if (!user) {
                this.currentUserRequest = undefined;
                this.permissionCache.clear();
            }
        });
    }

    getPermissionList(): Promise<string[]> {
        return lastValueFrom(this.http.get<string[]>('studio/permissions/list'));
    }

    getMyRoleInStudio(studioId: string): Promise<StudioRole> {
        return lastValueFrom(
            this.http.get<StudioRole>(`studio/${studioId}/my-role`),
        );
    }

    getAllByStudioId(studioId: string): Promise<StudioRole[]> {
        return lastValueFrom(
            this.http.get<StudioRole[]>(`studio/${studioId}/roles`),
        );
    }

    getById(studioId: string, roleId: string): Promise<StudioRole> {
        return lastValueFrom(
            this.http.get<StudioRole>(`studio/${studioId}/roles/${roleId}`),
        );
    }

    create(input: Partial<StudioRole>) {
        return lastValueFrom(
            this.http.post<StudioRole>(`studio/${input.studioId}/roles`, input),
        );
    }

    update(input: Partial<StudioRole>) {
        return lastValueFrom(
            this.http.put<StudioRole>(
                `studio/${input.studioId}/role/${input.id}`,
                input,
            ),
        );
    }

    updateRolePermissions(input: StudioRole, permissionKeys: string[]) {
        return lastValueFrom(
            this.http.put<StudioRole>(
                `studio/${input.studioId}/role/${input.id}/permissions`,
                {
                    permissionKeys,
                },
            ),
        ).then((role) => {
            this.invalidatePermissionCache(input.studioId);
            return role;
        });
    }

    delete(input: StudioRole) {
        return lastValueFrom(
            this.http.delete(`studio/${input.studioId}/role/${input.id}`),
        );
    }

    async hasPermission(permission: string): Promise<boolean> {
        const user = await this.loadCurrentUser();
        if (!user) return false;

        const studio = this.studioStore.getActive();
        if (user?.id === studio?.createdBy) return true;
        if (!studio) return false;
        const cacheKey = `${studio.id}:${user.id}`;
        let grantedPermissions = this.permissionCache.get(cacheKey);
        if (!grantedPermissions) {
            grantedPermissions = this.getMyRoleInStudio(studio.id)
                .then((role) => {
                    return new Set(
                        role.StudioRolePermissions?.filter((entry) => entry.granted).map(
                            (entry) => entry.permissionKey,
                        ) ?? [],
                    );
                })
                .catch((error: unknown) => {
                    this.permissionCache.delete(cacheKey);
                    throw error;
                });
            this.permissionCache.set(cacheKey, grantedPermissions);
        }

        const grantedPermissionsValues = await grantedPermissions;
        return grantedPermissionsValues.has(permission);
    }

    invalidatePermissionCache(studioId?: string): void {
        if (!studioId) {
            this.permissionCache.clear();
            return;
        }

        for (const cacheKey of this.permissionCache.keys()) {
            if (cacheKey.startsWith(`${studioId}:`)) {
                this.permissionCache.delete(cacheKey);
            }
        }
    }

    private async loadCurrentUser(): Promise<User | null> {
        const currentUser = this.authService.user$.value;
        if (currentUser) return currentUser;

        this.currentUserRequest ??= lastValueFrom(this.authService.me())
            .then((user) => user as User | null)
            .finally(() => {
                this.currentUserRequest = undefined;
            });
        return this.currentUserRequest;
    }
}
