import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../app.module';
import { TableColumn } from '../../../../models/tableColumn.model';
import { User } from '../../../../models/user.model';
import { AuthService } from '../../../../services/auth.service';
import { NotificationService } from '../../../../services/notification.service';
import { UserService } from '../../../../services/user.service';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { DeleteConfirmationDialogComponent } from '../../../ui/dialogs/delete-confirmation-dialog/delete-confirmation-dialog.component';
import { ManagePlanComponent } from '../../users-management/manage-plan/manage-plan.component';
import { ChangeRolesComponent } from './change-roles/change-roles.component';
import { SetPasswordComponent } from './set-password/set-password.component';

@Component({
  selector: 'app-users-management',
  imports: [AppModule],
  templateUrl: './users-management.component.html',
  styleUrl: './users-management.component.scss',
})
export class UsersManagementComponent {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);

  pageSize: number = 10;
  pageIndex: number = 1;
  name: string = '';
  users: User[] = [];
  loading = false;
  selectedUserId = '';
  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 4 },
    { property: 'email', columnLabel: 'Email', span: 5 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];

  get selectedUser() {
    return this.users.find((e) => e.id === this.selectedUserId);
  }

  public async onSearch() {
    if (!this.name.length) return;
    this.loading = true;
    this.users = await this.userService.getUsers(
      { name: this.name },
      this.pageSize,
      this.pageIndex,
    );
    this.loading = false;
  }

  public onSetPassword() {
    this.dialog.open(SetPasswordComponent, {
      data: this.selectedUser,
    });
  }

  public onChangeRoles() {
    this.dialog.open(ChangeRolesComponent, {
      data: this.selectedUser,
    });
  }

  public onManagePlan() {
    this.dialog.open(ManagePlanComponent, {
      data: this.selectedUser,
      width: '90%',
    });
  }

  public onDeleteUser() {
    const d = this.dialog.open(DeleteConfirmationDialogComponent);
    d.afterClosed().subscribe(async (result) => {
      try {
        if (result) {
          await this.userService.delete(this.selectedUserId);
          this.notification.showDeleted();
          this.onSearch();
        }
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
      }
    });
  }

  public onResetrandomPassword() {
    const d = this.dialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Reset password',
        description:
          'A random password will be generated and sent to the user email',
      },
    });
    d.afterClosed().subscribe((result: boolean) => {
      if (result && this.selectedUser) {
        try {
          this.authService.resetRandomPassword(this.selectedUser?.id);
        } catch (err: any) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }
}
