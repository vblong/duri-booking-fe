import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { NotificationService } from '../../../../services/notification.service';
import { RoleService } from '../../../../services/role.service';
import { Role } from '../../../../models/role.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { RoleEditComponent } from './role-edit/role-edit.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-role-management',
  imports: [AppModule],
  templateUrl: './role-management.component.html',
  styleUrl: './role-management.component.scss',
})
export class RoleManagementComponent implements OnInit {
  private readonly notification = inject(NotificationService);
  private readonly roleService = inject(RoleService);
  private readonly matDialog = inject(MatDialog);

  sRoleId: string = '';
  roles: Role[] = [];
  tableColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 2 },
    { property: 'slug', columnLabel: 'Slug', span: 2 },
    { property: 'isSystem', columnLabel: 'System role', span: 2 },
    { property: 'level', columnLabel: 'Level', span: 2 },
    { property: 'default', columnLabel: 'Default', span: 2 },
    { property: 'actions', columnLabel: '', span: 2 },
  ];

  get selectedRole() {
    return this.roles.find((e) => e.id === this.sRoleId);
  }

  public ngOnInit(): void {
    this.loadRole();
  }

  private async loadRole() {
    this.roles = await this.roleService.getAll();
  }

  public onAdd() {
    const d = this.matDialog.open(RoleEditComponent);
    d.afterClosed().subscribe(() => this.loadRole());
  }

  public onEdit() {
    const dialog = this.matDialog.open(RoleEditComponent, {
      data: {
        role: this.selectedRole,
      },
    });
    dialog.afterClosed().subscribe(() => this.loadRole());
  }

  public onDelete() {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete role',
        description: 'Are you sure?',
      },
    });
    d.afterClosed().subscribe(async (e) => {
      if (e) {
        const role = this.selectedRole;
        if (role) {
          try {
            await this.roleService.delete(role);
            this.notification.showDeleted();
            this.loadRole();
          } catch (err: any) {
            this.notification.showHttpErrorResponse(err);
          }
        }
      }
    });
  }
}
