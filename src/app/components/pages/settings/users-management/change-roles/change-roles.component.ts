import { Component, inject, OnInit } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { Role } from '../../../../../models/role.model';
import { UserRole } from '../../../../../models/user-role.model';
import { User } from '../../../../../models/user.model';
import { NotificationService } from '../../../../../services/notification.service';
import { RoleService } from '../../../../../services/role.service';
import { UserRoleService } from '../../../../../services/user-role.service';

@Component({
  selector: 'app-change-roles',
  imports: [AppModule],
  templateUrl: './change-roles.component.html',
  styleUrl: './change-roles.component.scss',
})
export class ChangeRolesComponent implements OnInit {
  private readonly userRoleService = inject(UserRoleService);
  private readonly notification = inject(NotificationService);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly roleService = inject(RoleService);

  userRoles: UserRole[] = [];
  roles: Role[] = [];
  mark: { [key: string]: boolean } = {};
  user!: User;
  dirty = false;
  public ngOnInit(): void {
    this.user = this.dialogData;
    this.loadData();
  }

  private async loadData() {
    this.roles = await this.roleService.getAll();
    if (!this.user) {
      this.notification.showError('Failed to extract user');
      return;
    }
    this.userRoles = await this.userRoleService.getByUserId(this.user.id);
    this.mark = {};
    for (const r of this.roles) {
      const assigned = this.userRoles.some((e) => e.roleId === r.id);
      this.mark[r.id] = assigned;
    }
  }

  public onChange(roleId: string, event: MatCheckboxChange) {
    this.mark[roleId] = event.checked;
    this.dirty = true;
  }

  public async onSave() {
    try {
      const addArray: { userId: string; roleId: string }[] = [];
      const removeArray: { userId: string; roleId: string }[] = [];
      const userId = this.user.id;
      for (const r of this.roles) {
        // add
        if (this.mark[r.id]) {
          const existed =
            this.userRoles.findIndex((e) => e.roleId === r.id) > -1;
          if (!existed) addArray.push({ userId, roleId: r.id });
        } else {
          // remove
          const existed =
            this.userRoles.findIndex((e) => e.roleId === r.id) > -1;
          if (existed) removeArray.push({ userId, roleId: r.id });
        }
      }
      await Promise.all(
        addArray.map((e) => this.userRoleService.create(e.userId, e.roleId))
      );
      await Promise.all(
        removeArray.map((e) => this.userRoleService.delete(e.userId, e.roleId))
      );
      this.notification.showSaved();
      this.dirty = false;
      this.loadData();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
