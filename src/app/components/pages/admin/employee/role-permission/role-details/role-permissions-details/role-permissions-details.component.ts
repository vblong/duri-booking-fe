import { Component, effect, inject, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { StudioRole } from '../../../../../../../models/studio-role-permission.model';
import { NotificationService } from '../../../../../../../services/notification.service';
import { StudioRolePermissionService } from '../../../../../../../services/studio-role-permission.service';

@Component({
  selector: 'app-role-permissions-details',
  imports: [
    TranslocoPipe,
    MatCheckboxModule,
    MatCardModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './role-permissions-details.component.html',
  styleUrl: './role-permissions-details.component.scss',
})
export class RolePermissionsDetailsComponent {
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );
  private readonly noti = inject(NotificationService);

  studioRole = model.required<StudioRole>();

  permissions: { [key: string]: boolean } = {};
  permissionGroups = [
    'studio',
    'booking',
    'service',
    'resource',
    'employee',
    'customer',
    'customerTag',
    'analytics',
  ];
  dirty = false;

  constructor() {
    effect(() => {
      if (this.studioRole()) {
        this.loadPermissions();
      }
    });
  }

  private async loadPermissions() {
    try {
      const permissionKeys =
        await this.studioRolePermissionService.getPermissionList();

      for (const k of permissionKeys) {
        this.permissions[k] =
          this.studioRole()?.StudioRolePermissions?.some(
            (p) => p?.permissionKey === k,
          ) ?? false;
      }
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected permissionsOfGroup(group: string) {
    return Object.keys(this.permissions).filter(
      (e) => e.split('.')?.[0] === group,
    );
  }

  protected isAllChecked(group: string): boolean {
    const keys = this.permissionsOfGroup(group);
    return keys.length > 0 && keys.every((k) => this.permissions[k]);
  }

  protected isSomeChecked(group: string): boolean {
    const keys = this.permissionsOfGroup(group);
    return keys.some((k) => this.permissions[k]) && !this.isAllChecked(group);
  }

  protected onToggleGroup(group: string) {
    const check = !this.isAllChecked(group);
    for (const k of this.permissionsOfGroup(group)) {
      this.permissions[k] = check;
    }
    this.dirty = true;
  }

  async onSave() {
    try {
      const permissionKeys = [];
      for (const p of Object.entries(this.permissions)) {
        if (p[1] === true) permissionKeys.push(p[0]);
      }
      this.studioRole.set(
        await this.studioRolePermissionService.updateRolePermissions(
          this.studioRole(),
          permissionKeys,
        ),
      );
      this.noti.showSaved();
      this.dirty = false;
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
