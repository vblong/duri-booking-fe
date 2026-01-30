import { Component, inject } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { UserService } from '../../../../services/user.service';
import { User } from '../../../../models/user.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { MatDialog } from '@angular/material/dialog';
import { SetPasswordComponent } from './set-password/set-password.component';
import { ChangeRolesComponent } from './change-roles/change-roles.component';
import { ManagePlanComponent } from '../../users-management/manage-plan/manage-plan.component';

@Component({
  selector: 'app-users-management',
  imports: [AppModule],
  templateUrl: './users-management.component.html',
  styleUrl: './users-management.component.scss',
})
export class UsersManagementComponent {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);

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
}
