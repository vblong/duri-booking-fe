import { Component, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { UserService } from '../../../../../services/user.service';
import { User } from '../../../../../models/user.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { StudioEmployeeService } from '../../../../../services/studio-employee.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioStore } from '../../../../../services/studio.store';

@Component({
  selector: 'app-employee-add',
  imports: [AppModule],
  templateUrl: './employee-add.component.html',
  styleUrl: './employee-add.component.scss',
})
export class EmployeeAddComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  users: User[] = [];
  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 4 },
    { property: 'email', columnLabel: 'Email', span: 5 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];
  searchString = '';
  pageSize = 10;
  pageIndex = 1;
  public ngOnInit(): void {
    this.loadUsers();
  }

  private async loadUsers() {
    this.users = await this.userService.getUsers(
      { name: this.searchString },
      this.pageSize,
      this.pageIndex
    );
  }

  public async onAdd(userId: string) {
    try {
      const studio = this.studioStore.getActive();
      if (!studio) {
        this.notification.showWarnResponse('Studio not found');
        return;
      }
      await this.studioEmployeeService.addEmployee(studio.id, userId, '', '');
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
