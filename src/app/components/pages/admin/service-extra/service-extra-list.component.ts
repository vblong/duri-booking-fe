import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, effect, inject, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppModule } from '../../../../app.module';
import { SYMBOL } from '../../../../enum/symbol.enum';
import { ServiceExtraEmployee } from '../../../../models/service-extra-employee.model';
import { ServiceExtra } from '../../../../models/service-extra.model';
import { Service } from '../../../../models/service.model';
import { Studio } from '../../../../models/studio.model';
import { TableColumn } from '../../../../models/tableColumn.model';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceExtraEmployeeService } from '../../../../services/service-extra-employee.service';
import { ServiceExtraService } from '../../../../services/service-extra.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../services/studio-employee.service';
import { StudioStore } from '../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceExtraCreateComponent } from './service-extra-create/service-extra-create.component';
import { ServiceExtraEditEmployeeComponent } from './service-extra-edit/service-extra-edit-employee/service-extra-edit-employee.component';
import { ServiceExtraEditComponent } from './service-extra-edit/service-extra-edit.component';

@Component({
  selector: 'app-admin-service-extra-list',
  imports: [AppModule, TimeFormatPipePipe],
  standalone: true,
  templateUrl: './service-extra-list.component.html',
  styleUrl: './service-extra-list.component.scss',
})
export class ServiceExtraListComponent {
  private readonly serviceExtraService = inject(ServiceExtraService);
  private readonly serviceExtraEmployeeService = inject(
    ServiceExtraEmployeeService
  );
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);
  private readonly studioEmployeeService = inject(StudioEmployeeService);

  SYMBOL = SYMBOL;

  _service!: Service;
  @Input() set service(param: Service) {
    this._service = param;
    if (this.service) this.loadServiceExtras();
  }
  get service() {
    return this._service;
  }

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Name', span: 4 },
    { property: 'price', columnLabel: 'Price', span: 4 },
    { property: 'durationInMinutes', columnLabel: 'Duration', span: 3 },
    // { property: 'active', columnLabel: 'Enable', span: 1 },
    // { property: 'internal', columnLabel: 'Internal', span: 1 },
    // { property: 'employees', columnLabel: 'Employees', span: 3 },
    { property: 'actions', columnLabel: '', span: 1 },
  ];

  get selectedServiceExtra() { return this.serviceExtras.find(e => e.id === this.selectedServiceExtraId) }

  studio!: Studio;
  serviceExtras: ServiceExtra[] = [];
  studioEmployees: UserRelationship[] = [];
  serviceExtraEployees: ServiceExtraEmployee[] = [];
  selectedServiceExtraId: string = '';

  constructor() {
    effect(() => {
      const studio = this.studioStore.getActive();
      if (studio) {
        this.studio = studio;
        this.loadServiceExtraEmployees();
      }
    });
  }

  private async loadServiceExtraEmployees() {
    this.serviceExtraEployees =
      await this.serviceExtraEmployeeService.getByStudio(this.studio.id);
    this.studioEmployees = await this.studioEmployeeService.getByStudioId(
      this.studio.id
    );
  }

  private async loadServiceExtras() {
    this.serviceExtras =
      await this.serviceExtraService.getServiceExtraByServiceId(
        this.service.id
      );
  }

  public onCreate() {
    const dialog = this.matDialog.open(ServiceExtraCreateComponent, {
      data: {
        serviceId: this.service.id,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServiceExtras();
      }
    });
  }

  public onEdit(id: string) {
    const serviceExtra = this.serviceExtras.find((e) => e.id === id);
    if (!serviceExtra) {
      this.notification.showGeneralError();
      return;
    }
    const editingServiceExtraEmployees = this.serviceExtraEployees.filter(
      (see: ServiceExtraEmployee) => see.serviceExtraId === serviceExtra.id
    );
    const dialog = this.matDialog.open(ServiceExtraEditComponent, {
      data: {
        serviceExtra: serviceExtra,
        studio: this.studio,
        serviceExtraEmployees: editingServiceExtraEmployees,
        studioEmployees: this.studioEmployees,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe(() => {
      this.loadServiceExtras();
      this.loadServiceExtraEmployees();
    });
  }

  public onDelete(id: string) {
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: 'Delete service extra',
        description: 'Are you sure you want to delete? ',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceExtraService.delete(id);
          this.notification.showDeleted();
          this.loadServiceExtras();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  public async drop(event: any) {
    try {
      moveItemInArray(
        this.serviceExtras,
        event.previousIndex,
        event.currentIndex
      );
      this.serviceExtras = this.serviceExtras.map((sc, index: number) => ({
        ...sc,
        sortOrder: index,
      }));
      await Promise.all(
        this.serviceExtras.map((s) => this.serviceExtraService.update(s))
      );
      this.notification.showSaved();
      this.loadServiceExtras();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public getServiceResponsibleEmployees(
    serviceExtraId: string
  ): UserRelationship[] {
    const employeeIds = new Set(this.serviceExtraEployees
      .filter((e) => e.serviceExtraId === serviceExtraId)
      .map((e) => e.employeeId));
    return this.studioEmployees.filter((se) => employeeIds.has(se.id));
  }

  protected onEditTeammember() {
    if (!this.selectedServiceExtra) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ServiceExtraEditEmployeeComponent, {
      data: {
        serviceExtra: this.selectedServiceExtra,
        employees: this.studioEmployees
      },
      width: '80vw'
    });
    d.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServiceExtras();
      }
    })
  }
}
