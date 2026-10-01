import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { StudioRole } from '../models/studio-role-permission.model';

@Injectable({ providedIn: 'root' })
export class StudioRolePermissionService {
    private readonly http = inject(HttpClient);

    getPermissionList(): Promise<string[]> {
        return lastValueFrom(this.http.get<string[]>('studio/permissions/list'));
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
        );
    }

    delete(input: StudioRole) {
        return lastValueFrom(
            this.http.delete(`studio/${input.studioId}/role/${input.id}`),
        );
    }
}
