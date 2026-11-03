import { Component, effect, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { ServiceEmployee } from '../../../../../../models/service-employee.model';
import { Service } from '../../../../../../models/service.model';
import { Studio } from '../../../../../../models/studio.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { NotificationService } from '../../../../../../services/notification.service';
import { ServiceEmployeeService } from '../../../../../../services/service-employee.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { EditPropertyComponent } from '../../../employee/employee-edit-services/edit-property/edit-property.component';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';

@Component({
  selector: 'app-service-edit-employee',
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    TimeFormatPipePipe,
    MatMenuModule,
    TranslocoModule,
    HasPermissionDirective,
  ],
  templateUrl: './service-edit-employee.component.html',
  styleUrl: './service-edit-employee.component.scss',
})
export class ServiceEditEmployeeComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  private readonly matData = inject(MAT_DIALOG_DATA);
  private readonly serviceEmployeeService = inject(ServiceEmployeeService);
  private readonly matDialog = inject(MatDialog);
  private readonly transloco = inject(TranslocoService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;
  service!: Service;
  serviceEmployees: ServiceEmployee[] = [];
  employees: any[] = [];
  displayedColumns: TableColumn[] = [
    {
      columnLabel: 'Administration.Team.TeamMemberName',
      property: 'name',
      span: 6,
    },
    { columnLabel: 'Common.Price', property: 'price', span: 2 },
    {
      columnLabel: 'Administration.Service.Edit.Duration',
      property: 'duration',
      span: 2,
    },
    { columnLabel: '', property: 'actions', span: 2 },
  ];
  selectedEmployeeId = null;

  get selectedEmployee() {
    return this.employees.find((e) => e.id === this.selectedEmployeeId);
  }

  get selectedServiceEmployee() {
    return this.serviceEmployees.find(
      (e) => e.employeeId === this.selectedEmployeeId,
    );
  }

  constructor() {
    effect(() => {
      const studio = this.studioStore.getActive();
      if (studio) {
        this.studio = studio;
        this.loadServiceEmployees();
      }
    });
  }

  public ngOnInit(): void {
    this.employees = this.matData.employees ?? [];
    this.service = this.matData.service ?? null;
  }

  private async loadServiceEmployees() {
    this.serviceEmployees = await this.serviceEmployeeService.getByStudio(
      this.studio.id,
    );
    this.serviceEmployees = this.serviceEmployees.filter(
      (e) => e.serviceId === this.service.id,
    );
  }

  protected getEmployeeServiceInfo(emploeeId: string) {
    const se = this.serviceEmployees.find((e) => e.employeeId === emploeeId);
    return { price: se?.price, durationInMinutes: se?.durationInMinutes };
  }

  protected isEmployeeAssigned(employeeId: string) {
    return this.serviceEmployees.find(
      (e) => e.employeeId === employeeId && this.service.id === e.serviceId,
    );
  }

  protected async onAssignEmployee(employeeId: string) {
    if (!this.studio) {
      this.notification.showError('Studio not found');
      return;
    }
    try {
      await this.serviceEmployeeService.create(this.studio.id, {
        durationInMinutes: this.service.durationInMinutes,
        employeeId: employeeId,
        price: this.service.price,
        serviceId: this.service.id,
      });
      this.notification.showSaved();
      this.loadServiceEmployees();
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  protected onEditServiceEmployee() {
    const d = this.matDialog.open(EditPropertyComponent, {
      data: {
        price: this.selectedServiceEmployee?.price,
        durationInMinutes: this.selectedServiceEmployee?.durationInMinutes,
        base: {
          price: this.service.price,
          durationInMinutes: this.service.durationInMinutes,
        },
      },
    });
    d.afterClosed().subscribe(
      async (result: { price: number; durationInMinutes: number }) => {
        if (result) {
          try {
            await this.serviceEmployeeService.update(this.studio.id, {
              price: result.price,
              durationInMinutes: result.durationInMinutes,
              serviceId: this.service.id,
              employeeId: this.selectedEmployee.id,
            });
            this.notification.showSaved();
            this.loadServiceEmployees();
          } catch (err: any) {
            this.notification.showHttpErrorResponse(err);
          }
        }
      },
    );
  }

  protected onDeleteServiceEmployee() {
    if (!this.selectedEmployee || !this.service || !this.selectedEmployeeId) {
      return;
    }

    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.transloco.translate(
          'Administration.Service.Edit.Employee.Delete',
          {
            name:
              this.selectedEmployee?.relationShip?.alias ??
              this.selectedEmployee.name,
          },
        ),
        description: this.transloco.translate(
          'Administration.Service.Edit.Employee.DeleteDescription',
        ),
      },
    });
    d.afterClosed().subscribe(async (result: boolean) => {
      try {
        if (result) {
          await this.serviceEmployeeService.delete(
            this.studio.id,
            this.service.id,
            this.selectedEmployee.id,
          );
          this.notification.showDeleted();
          this.loadServiceEmployees();
        }
      } catch (err: any) {
        this.notification.showHttpErrorResponse(err);
      }
    });
  }
}
