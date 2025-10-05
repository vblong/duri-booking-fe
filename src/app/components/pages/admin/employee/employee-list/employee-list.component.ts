import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { Studio } from '../../../../../models/studio.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { NotificationService } from '../../../../../services/notification.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../services/studio.store';
import { EmployeeAddComponent } from '../employee-add/employee-add.component';
import { EmployeeEditComponent } from '../employee-edit/employee-edit.component';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';

@Component({
  selector: 'app-employee-list',
  imports: [AppModule],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly studioStore = inject(StudioStore);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);

  studio!: Studio;
  selectedEmployeeId = '';
  employees: UserRelationship[] = [];

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 6 },
    // { property: 'email', columnLabel: 'Email', span: 3 },
    { property: 'role', columnLabel: 'Role', span: 3 },
    { property: 'actions', columnLabel: '', span: 3 },
  ];

  public ngOnInit(): void {
    this.loadEmployees();
  }

  private async loadEmployees() {
    const studio = this.studioStore.getActive();
    if (!studio) return;
    this.employees = await this.studioEmployeeService.getByStudioId(studio.id);
  }

  public onAdd() {
    const dialog = this.matDialog.open(EmployeeAddComponent, {
      width: '80vw',
      height: 'auto',
      data: {},
    });
    dialog.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onEdit(employeeId: string) {
    const d = this.matDialog.open(EmployeeEditComponent, {
      data: {
        employee: this.employees.find((e) => e.id === employeeId),
      },
    });
    d.afterClosed().subscribe(() => this.loadEmployees());
  }

  public onRemoveEmployee(employeeId: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Do you really want to remove this team member?',
        description: 'All settings related to this member will be removed',
      },
    });
    const employeeInEdit = this.employees.find((e) => e.id === employeeId);
    d.afterClosed().subscribe(async (result: boolean) => {
      if (result && employeeInEdit) {
        try {
          await this.studioEmployeeService.removeEmployee(
            employeeInEdit?.relationShip.studioId,
            employeeInEdit?.relationShip.employeeId
          );
          this.notification.showDeleted();
          this.loadEmployees();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  public async onDelete(ur: UserRelationship) {
    try {
      const relationshipId = ur.relationShip.id;
      await this.studioEmployeeService.deleteRelationship(relationshipId);
      this.notification.showDeleted();
      this.loadEmployees();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
