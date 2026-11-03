import { Component, effect, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { TranslocoService } from '@jsverse/transloco';
import { AppModule } from '../../../../../../app.module';
import { SYMBOL } from '../../../../../../enum/symbol.enum';
import { ServiceExtraEmployee } from '../../../../../../models/service-extra-employee.model';
import { ServiceExtra } from '../../../../../../models/service-extra.model';
import { Studio } from '../../../../../../models/studio.model';
import { TableColumn } from '../../../../../../models/tableColumn.model';
import { NotificationService } from '../../../../../../services/notification.service';
import { ServiceExtraEmployeeService } from '../../../../../../services/service-extra-employee.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { EditPropertyComponent } from '../../../employee/employee-edit-services/edit-property/edit-property.component';
import { TimeFormatPipePipe } from '../../../../../../pipes/time-format-pipe.pipe';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';

@Component({
  selector: 'app-service-extra-edit-employee',
  imports: [AppModule, TimeFormatPipePipe, HasPermissionDirective],
  templateUrl: './service-extra-edit-employee.component.html',
  styleUrl: './service-extra-edit-employee.component.scss',
})
export class ServiceExtraEditEmployeeComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  private readonly matData = inject(MAT_DIALOG_DATA);
  private readonly serviceExtraEmployeeService = inject(
    ServiceExtraEmployeeService,
  );
  private readonly matDialog = inject(MatDialog);
  private readonly transloco = inject(TranslocoService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;
  serviceExtra!: ServiceExtra;
  serviceEmployees: ServiceExtraEmployee[] = [];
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
        this.loadServiceExtraEmployees();
      }
    });
  }

  public ngOnInit(): void {
    this.employees = this.matData.employees ?? [];
    this.serviceExtra = this.matData.serviceExtra ?? null;
  }

  private async loadServiceExtraEmployees() {
    this.serviceEmployees = await this.serviceExtraEmployeeService.getByStudio(
      this.studio.id,
    );
    this.serviceEmployees = this.serviceEmployees.filter(
      (e) => e.serviceExtraId === this.serviceExtra.id,
    );
  }

  protected getEmployeeServiceInfo(emploeeId: string) {
    const se = this.serviceEmployees.find((e) => e.employeeId === emploeeId);
    return { price: se?.price, durationInMinutes: se?.durationInMinutes ?? 0 };
  }

  protected isEmployeeAssigned(employeeId: string) {
    return this.serviceEmployees.find(
      (e) =>
        e.employeeId === employeeId &&
        this.serviceExtra.id === e.serviceExtraId,
    );
  }

  protected async onAssignEmployee(employeeId: string) {
    if (!this.studio) {
      this.notification.showError('Studio not found');
      return;
    }
    try {
      await this.serviceExtraEmployeeService.create(this.studio.id, {
        durationInMinutes: this.serviceExtra.durationInMinutes,
        employeeId: employeeId,
        price: this.serviceExtra.price,
        serviceExtraId: this.serviceExtra.id,
      });
      this.notification.showSaved();
      this.loadServiceExtraEmployees();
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
          price: this.serviceExtra.price,
          durationInMinutes: this.serviceExtra.durationInMinutes,
        },
      },
    });
    d.afterClosed().subscribe(
      async (result: { price: number; durationInMinutes: number }) => {
        if (result) {
          try {
            await this.serviceExtraEmployeeService.update(this.studio.id, {
              price: result.price,
              durationInMinutes: result.durationInMinutes,
              serviceExtraId: this.serviceExtra.id,
              employeeId: this.selectedEmployee.id,
            });
            this.notification.showSaved();
            this.loadServiceExtraEmployees();
          } catch (err: any) {
            this.notification.showHttpErrorResponse(err);
          }
        }
      },
    );
  }

  protected onDeleteServiceEmployee() {
    if (
      !this.selectedEmployee ||
      !this.serviceExtra ||
      !this.selectedEmployeeId
    ) {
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
          await this.serviceExtraEmployeeService.delete(
            this.studio.id,
            this.serviceExtra.id,
            this.selectedEmployee.id,
          );
          this.notification.showDeleted();
          this.loadServiceExtraEmployees();
        }
      } catch (err: any) {
        this.notification.showHttpErrorResponse(err);
      }
    });
  }
}
