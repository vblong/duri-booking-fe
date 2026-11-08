import { Component, effect, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MatCheckboxChange,
  MatCheckboxModule,
} from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { ClientServiceCatalog } from '../../../../../models/client-service.model';
import { ServiceEmployee } from '../../../../../models/service-employee.model';
import { ServiceExtraEmployee } from '../../../../../models/service-extra-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceEmployeeService } from '../../../../../services/service-employee.service';
import { ServiceExtraEmployeeService } from '../../../../../services/service-extra-employee.service';
import { ServiceService } from '../../../../../services/service.service';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../services/studio.store';
import { EditPropertyComponent } from './edit-property/edit-property.component';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-employee-edit-services',
  imports: [
    TranslocoPipe,
    MatDialogModule,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    TimeFormatPipePipe,
    HasPermissionDirective,
    MatCardModule,
  ],
  templateUrl: './employee-edit-services.component.html',
  styleUrl: './employee-edit-services.component.scss',
})
export class EmployeeEditServicesComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly matDialog = inject(MatDialog);
  private readonly serviceEmployeeService = inject(ServiceEmployeeService);
  private readonly serviceExtraEmployeeService = inject(
    ServiceExtraEmployeeService,
  );
  private readonly serviceService = inject(ServiceService);
  private readonly notification = inject(NotificationService);
  private readonly studioStore = inject(StudioStore);

  employee!: UserRelationship;
  serviceEmployees: ServiceEmployee[] = [];
  serviceEmployeesOriginal: ServiceEmployee[] = [];
  serviceExtraEmployees: ServiceExtraEmployee[] = [];
  serviceExtraEmployeesOriginal: ServiceExtraEmployee[] = [];
  serviceCatalogs: ClientServiceCatalog[] = [];
  studio!: Studio | null | undefined;
  dirty = false;

  constructor() {
    effect(() => {
      this.studio = this.studioStore.getActive();
      if (this.studio) {
        this.loadServices();
        this.loadData();
      }
    });
  }

  public ngOnInit(): void {
    this.employee = this.dialogData?.employee;
  }

  private loadData() {
    if (this.employee) {
      this.loadServiceEmployees();
      this.loadServiceExtraEmployees();
    }
  }

  private async loadServices() {
    if (!this.studio) return;
    this.serviceService
      .getAllClientServicesByStudioId(this.studio.id)
      .subscribe((sc: ClientServiceCatalog[]) => {
        this.serviceCatalogs = sc;
      });
  }

  private async loadServiceEmployees() {
    if (!this.studio || !this.employee) return;
    this.serviceEmployees =
      await this.serviceEmployeeService.getByStudioEmployee(
        this.studio.id,
        this.employee.id,
      );
    this.serviceEmployeesOriginal = [...this.serviceEmployees];
  }

  private async loadServiceExtraEmployees() {
    if (!this.studio || !this.employee) return;
    this.serviceExtraEmployees =
      await this.serviceExtraEmployeeService.getByStudioEmployee(
        this.studio.id,
        this.employee.id,
      );
    this.serviceExtraEmployeesOriginal = [...this.serviceExtraEmployees];
  }

  public serviceSelected(
    serviceId: string,
    scId: string,
    sgId: string,
    fully: boolean,
  ) {
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return false;
    const sg = sc.serviceGroups.find((e) => e.id === sgId);
    if (!sg) return false;
    const s = sg.services.find((e) => e.id === serviceId);
    if (!s) return false;
    const currentServiceEmployeeIds = new Set(
      this.serviceEmployees.map((e) => e.serviceId),
    );
    const currentServiceExtraEmployeeIds = new Set(
      s.serviceExtras?.map((e) => e.id),
    );
    if (fully)
      return (
        currentServiceEmployeeIds.has(s.id) &&
        s.serviceExtras?.every((e) => currentServiceExtraEmployeeIds.has(e.id))
      );

    return (
      currentServiceEmployeeIds.has(s.id) &&
      s.serviceExtras?.some((e) => currentServiceExtraEmployeeIds.has(e.id)) &&
      !s.serviceExtras?.every((e) => currentServiceExtraEmployeeIds.has(e.id))
    );
  }

  public assignedService(serviceId: string): ServiceEmployee | undefined {
    return this.serviceEmployees.find((e) => e.serviceId === serviceId);
  }

  public assignedServiceExtra(
    serviceExtraId: string,
  ): ServiceExtraEmployee | undefined {
    return this.serviceExtraEmployees.find(
      (e) => e.serviceExtraId === serviceExtraId,
    );
  }

  public onServiceCheckedChange(
    event: MatCheckboxChange,
    scId: string,
    sgId: string,
    sId: string,
    triggerRelative: boolean,
  ) {
    this.dirty = true;
    const checked = event.checked;
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return;
    const sg = sc.serviceGroups.find((e) => e.id === sgId);
    if (!sg) return;
    const s = sg.services.find((e) => e.id === sId);
    if (!s) return;
    const seIds = new Set(s?.serviceExtras?.map((e) => e.id));
    if (checked === false) {
      this.serviceEmployees = this.serviceEmployees.filter(
        (e) => e.serviceId !== sId,
      );
      this.serviceExtraEmployees = this.serviceExtraEmployees.filter(
        (e) => !seIds.has(e.serviceExtraId),
      );
    } else {
      this.serviceEmployees.push({
        employeeId: this.employee.id,
        durationInMinutes: s?.durationInMinutes,
        price: s?.price,
        serviceId: sId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Also check all its children service extras if needed
      if (triggerRelative)
        for (const id of seIds) {
          this.onServiceExtraCheckedChange(
            { checked: true } as MatCheckboxChange,
            scId,
            sgId,
            sId,
            id,
            false,
          );
        }
    }
  }

  public onServiceExtraCheckedChange(
    event: MatCheckboxChange,
    scId: string,
    sgId: string,
    sId: string,
    seId: string,
    triggerRelative: boolean,
  ) {
    this.dirty = true;
    const checked = event.checked;
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return;
    const sg = sc.serviceGroups.find((e) => e.id === sgId);
    if (!sg) return;
    const s = sg.services.find((e) => e.id === sId);
    if (!s) return;
    const se = s.serviceExtras?.find((e) => e.id === seId);
    if (!se) return;
    if (checked) {
      this.serviceExtraEmployees.push({
        createdAt: new Date(),
        durationInMinutes: se.durationInMinutes,
        employeeId: this.employee.id,
        price: se.price,
        serviceExtraId: seId,
        updatedAt: new Date(),
      });

      // Also check its parent service if not checked yet
      if (
        triggerRelative &&
        !this.serviceEmployees.some((e) => e.serviceId === s.id)
      ) {
        this.onServiceCheckedChange(
          { checked: true } as MatCheckboxChange,
          scId,
          sgId,
          sId,
          false,
        );
      }
    } else {
      this.serviceExtraEmployees = this.serviceExtraEmployees.filter(
        (e) => e.serviceExtraId !== seId,
      );
    }
  }

  public async onSave() {
    if (!this.studio) return;

    try {
      // Build change
      const changedServices = this.buildChangedServicesArrays();
      const changedServiceExtras = this.buildChangedServiceExtraArrays();

      await this.serviceEmployeeService.multiUpdate(
        this.studio?.id,
        changedServices,
      );
      await this.serviceExtraEmployeeService.multiUpdate(
        this.studio?.id,
        changedServiceExtras,
      );

      this.notification.showSaved();
      this.dirty = false;
      this.loadData();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private buildChangedServicesArrays() {
    const currentMap: { [key: string]: ServiceEmployee } = {};
    const originalMap: { [key: string]: ServiceEmployee } = {};

    for (const se of this.serviceEmployees)
      currentMap[se.serviceId] = { ...se };
    for (const ose of this.serviceEmployeesOriginal)
      originalMap[ose.serviceId] = { ...ose };
    const changedServices = [];
    for (const id of Object.keys(currentMap)) {
      const theServiceEmployee = currentMap[id];
      if (Object.keys(originalMap).includes(id)) {
        // update
        const theOriginalServiceEmployee = originalMap[id];
        if (
          theServiceEmployee.price !== theOriginalServiceEmployee.price ||
          theServiceEmployee.durationInMinutes !==
          theOriginalServiceEmployee.durationInMinutes
        ) {
          changedServices.push(theServiceEmployee);
        }
      } else {
        // Add
        changedServices.push(theServiceEmployee);
      }
    }

    for (const id of Object.keys(originalMap)) {
      const theServiceEmployee = originalMap[id];
      // Delete
      if (Object.keys(currentMap).includes(id) === false) {
        changedServices.push({
          ...theServiceEmployee,
          price: -1,
          durationInMinutes: -1,
        });
      }
    }

    return changedServices;
  }

  private buildChangedServiceExtraArrays() {
    const currentMap: { [key: string]: ServiceExtraEmployee } = {};
    const originalMap: { [key: string]: ServiceExtraEmployee } = {};

    for (const see of this.serviceExtraEmployees)
      currentMap[see.serviceExtraId] = { ...see };
    for (const osee of this.serviceExtraEmployeesOriginal)
      originalMap[osee.serviceExtraId] = { ...osee };

    const changedServices: any[] = [];
    for (const id of Object.keys(currentMap)) {
      const theServiceExtraEmployee = currentMap[id];
      if (Object.keys(originalMap).includes(id)) {
        // Update
        const theOriginalServiceExtraEmployee = originalMap[id];
        if (
          theServiceExtraEmployee.price !==
          theOriginalServiceExtraEmployee.price ||
          theServiceExtraEmployee.durationInMinutes !==
          theOriginalServiceExtraEmployee.durationInMinutes
        ) {
          changedServices.push(theServiceExtraEmployee);
        }
      } else {
        // Add
        changedServices.push(theServiceExtraEmployee);
      }
    }

    for (const id of Object.keys(originalMap)) {
      const theServiceExtraEmployee = originalMap[id];
      // Delete
      if (Object.keys(currentMap).includes(id) === false) {
        changedServices.push({
          ...theServiceExtraEmployee,
          price: -1,
          durationInMinutes: -1,
        });
      }
    }

    return changedServices;
  }

  public onEdit(scId: string, sgId: string, sId: string, seId: string | null) {
    const theService: ServiceEmployee | ServiceExtraEmployee | undefined = seId
      ? this.serviceExtraEmployees.find((e) => e.serviceExtraId === seId)
      : this.serviceEmployees.find((e) => e.serviceId === sId);

    if (!theService) {
      this.notification.showError("Error: can't determine the service");
      return;
    }

    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    const sg = sc?.serviceGroups.find((e) => e.id === sgId);
    const s = sg?.services.find((e) => e.id === sId);
    let se = null;
    if (seId) se = s?.serviceExtras?.find((e) => e.id === seId);
    if (!s && !se) {
      this.notification.showError('Service or service extra not found');
      return;
    }

    const d = this.matDialog.open(EditPropertyComponent, {
      data: {
        price: theService.price,
        durationInMinutes: theService.durationInMinutes,
        base: {
          price: se?.price ?? s?.price,
          durationInMinutes: se?.durationInMinutes ?? s?.durationInMinutes,
        },
      },
    });
    d.afterClosed().subscribe(
      (result: { price: number; durationInMinutes: number }) => {
        if (result) {
          if (seId) {
            this.serviceExtraEmployees = this.serviceExtraEmployees.map(
              (e) => ({
                ...e,
                price: e.serviceExtraId === seId ? result.price : e.price,
                durationInMinutes:
                  e.serviceExtraId === seId
                    ? result.durationInMinutes
                    : e.durationInMinutes,
              }),
            );
          } else {
            this.serviceEmployees = this.serviceEmployees.map((e) => ({
              ...e,
              price: e.serviceId === sId ? result.price : e.price,
              durationInMinutes:
                e.serviceId === sId
                  ? result.durationInMinutes
                  : e.durationInMinutes,
            }));
          }
          this.dirty = true;
        }
      },
    );
  }

  public onChangeAll(scId: string, sgId: string | null, checked: boolean) {
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return;
    if (sgId) {
      const sg = sc.serviceGroups.find((e) => e.id === sgId);
      if (!sg) return;
      for (const s of sg.services) {
        this.onServiceCheckedChange(
          { checked: checked } as MatCheckboxChange,
          scId,
          sgId,
          s.id,
          true,
        );
      }
    } else {
      for (const sg of sc.serviceGroups) {
        for (const s of sg.services) {
          this.onServiceCheckedChange(
            { checked: checked } as MatCheckboxChange,
            scId,
            sg.id,
            s.id,
            true,
          );
        }
      }
    }
  }

  public isAllChecked(scId: string, sgId: string | null) {
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return false;
    if (sgId) {
      const sg = sc.serviceGroups.find((e) => e.id === sgId);
      if (!sg) return false;
      for (const s of sg.services) {
        if (!this.serviceEmployees.some((e) => e.serviceId === s.id))
          return false;
        for (const se of s?.serviceExtras ?? []) {
          if (
            !this.serviceExtraEmployees.some((e) => e.serviceExtraId === se.id)
          )
            return false;
        }
      }
    } else {
      for (const sg of sc.serviceGroups) {
        for (const s of sg.services) {
          if (!this.serviceEmployees.some((e) => e.serviceId === s.id))
            return false;
          for (const se of s.serviceExtras ?? []) {
            if (
              !this.serviceExtraEmployees.some(
                (e) => e.serviceExtraId === se.id,
              )
            )
              return false;
          }
        }
      }
    }
    return true;
  }

  public isAllUnchecked(scId: string, sgId: string | null) {
    const sc = this.serviceCatalogs.find((e) => e.id === scId);
    if (!sc) return false;
    if (sgId) {
      const sg = sc.serviceGroups.find((e) => e.id === sgId);
      if (!sg) return false;
      for (const s of sg.services) {
        if (this.serviceEmployees.find((e) => e.serviceId === s.id))
          return false;
        for (const se of s?.serviceExtras ?? []) {
          if (
            this.serviceExtraEmployees.find((e) => e.serviceExtraId === se.id)
          )
            return false;
        }
      }
    } else {
      for (const sg of sc.serviceGroups) {
        for (const s of sg.services) {
          if (this.serviceEmployees.find((e) => e.serviceId === s.id))
            return false;
          for (const se of s.serviceExtras ?? []) {
            if (
              this.serviceExtraEmployees.find((e) => e.serviceExtraId === se.id)
            )
              return false;
          }
        }
      }
    }
    return true;
  }
}
