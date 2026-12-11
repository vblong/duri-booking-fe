import { DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  Component,
  DestroyRef,
  effect,
  inject,
  Input,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import {
  TranslocoModule,
  TranslocoPipe,
  TranslocoService,
} from '@jsverse/transloco';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { getImageURLByFilename } from '../../../../../helper/file.helper';
import { ServiceEmployee } from '../../../../../models/service-employee.model';
import { Service } from '../../../../../models/service.model';
import { Studio } from '../../../../../models/studio.model';
import { TableColumn } from '../../../../../models/tableColumn.model';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceEmployeeService } from '../../../../../services/service-employee.service';
import { ServiceService } from '../../../../../services/service.service';
import {
  StudioEmployeeService,
  UserRelationship,
} from '../../../../../services/studio-employee.service';
import { StudioStore } from '../../../../../services/studio.store';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { ServiceExtraListComponent } from '../../service-extra/service-extra-list.component';
import { ServiceCreateComponent } from '../service-create/service-create.component';
import { ServiceEditEmployeeComponent } from '../service-edit/service-edit-employee/service-edit-employee.component';
import { ServiceEditResourceComponent } from '../service-edit/service-edit-resource/service-edit-resource.component';
import { ServiceEditComponent } from '../service-edit/service-edit.component';

@Component({
  selector: 'app-admin-service-list',
  imports: [
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    TranslocoPipe,
    TimeFormatPipePipe,
    ServiceExtraListComponent,
    HasPermissionDirective,
    DragDropModule,
    MatExpansionModule,
    TranslocoModule,
    MatIconModule,
    MatButtonModule,
  ],
  standalone: true,
  templateUrl: './service-list.component.html',
  styleUrl: './service-list.component.scss',
})
export class ServiceListComponent implements OnInit {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  private readonly serviceEmployeeService = inject(ServiceEmployeeService);
  private readonly serviceService = inject(ServiceService);
  private readonly matDialog = inject(MatDialog);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly studioStore = inject(StudioStore);
  private readonly studioEmployeeService = inject(StudioEmployeeService);
  private readonly transloco = inject(TranslocoService);
  private readonly deviceService = inject(DeviceService);
  private readonly destroyRef = inject(DestroyRef);

  private _serviceGroupId: string = '';
  @Input() set serviceGroupId(param: string) {
    this._serviceGroupId = param;
    if (this.studio) {
      this.loadServices();
      this.loadServiceEmployees();
    }
  }
  get serviceGroupId(): string {
    return this._serviceGroupId;
  }

  get selectedService() {
    return this.services.find((e) => e.id === this.selectedServiceId);
  }

  mobile$ = this.deviceService.isMobile$;

  reorderMode: boolean = false;
  services: Service[] = [];
  selectedExtras: boolean = false;
  selectedServiceId: string = '';
  studio!: Studio;
  studioEmployees: UserRelationship[] = [];
  serviceEmployees: ServiceEmployee[] = [];
  expandExtras = new Set<string>();

  displayedColumns: TableColumn[] = [
    { property: 'name', columnLabel: 'Common.Name', span: 4 },
    { property: 'image', columnLabel: 'Common.Image', span: 3 },
    { property: 'price', columnLabel: 'Common.Price', span: 2 },
    { property: 'durationInMinutes', columnLabel: 'Common.Duration', span: 2 },
    { property: 'actions', columnLabel: '', span: 1 },
  ];

  constructor() {
    effect(() => {
      const studio = this.studioStore.getActive();
      if (studio) {
        this.studio = studio;
        this.loadServices();
        this.loadServiceEmployees();
      }
    });
  }

  public ngOnInit(): void {
    this.mobile$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isMobile: boolean) => this.buildTableHeaders(isMobile));
  }

  private async buildTableHeaders(isMobile: boolean) {
    this.displayedColumns = [
      { property: 'name', columnLabel: 'Common.Name', span: isMobile ? 3 : 4 },
      {
        property: 'image',
        columnLabel: 'Common.Image',
        span: isMobile ? 0 : 3,
      },
      {
        property: 'price',
        columnLabel: 'Common.Price',
        span: isMobile ? 3 : 2,
      },
      {
        property: 'durationInMinutes',
        columnLabel: 'Common.Duration',
        span: isMobile ? 3 : 2,
      },
      { property: 'actions', columnLabel: '', span: isMobile ? 2 : 1 },
    ];
  }

  private async loadServiceEmployees() {
    this.serviceEmployees = await this.serviceEmployeeService.getByStudio(
      this.studio.id,
    );
    this.studioEmployees = await this.studioEmployeeService.getByStudioId(
      this.studio.id,
    );
  }

  public async loadServices(): Promise<void> {
    this.services = await this.serviceService.getByServiceGroupId(
      this.studio.id,
      this.serviceGroupId,
    );
  }

  public getImageUrl(filename: string) {
    return getImageURLByFilename(filename);
  }

  public onCreate() {
    const dialog = this.matDialog.open(ServiceCreateComponent, {
      data: {
        serviceGroupId: this.serviceGroupId,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServices();
      }
    });
  }

  public onDetails(id: string) {
    this.router.navigate(['/admin/service-details', id]);
  }

  public onEdit(id: string) {
    const editingService = this.services.find((e) => e.id === id);
    if (!editingService) {
      this.notification.showGeneralError();
      return;
    }
    const editingServiceEmployees = this.serviceEmployees.filter(
      (se: ServiceEmployee) => se.serviceId === editingService.id,
    );
    const dialog = this.matDialog.open(ServiceEditComponent, {
      data: {
        studio: this.studio,
        service: editingService,
        serviceEmployees: editingServiceEmployees,
        studioEmployees: this.studioEmployees,
      },
      width: '800px',
      height: '600px',
    });
    dialog.afterClosed().subscribe(() => {
      this.loadServices();
      this.loadServiceEmployees();
    });
  }

  public onEditResource() {
    if (!this.selectedService) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ServiceEditResourceComponent, {
      data: {
        service: this.selectedService,
      },
      width: '80vw',
    });
    d.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServices();
      }
    });
  }

  public onEditTeammember() {
    if (!this.selectedService) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ServiceEditEmployeeComponent, {
      data: {
        service: this.selectedService,
        employees: this.studioEmployees,
      },
      width: '80vw',
    });
    d.afterClosed().subscribe((result) => {
      if (result) {
        this.notification.showSaved();
        this.loadServices();
      }
    });
  }

  public onDelete(id: string) {
    const s = this.services.find((e) => e.id === id);
    if (!s) {
      this.notification.showGeneralError();
      return;
    }
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      data: {
        title: this.transloco.translate(
          'Administration.Service.Service.Delete',
          { name: s.name },
        ),
        description: 'Administration.Service.Service.DeleteDescription',
      },
    });
    d.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.serviceService.delete(this.studio.id, id);
          this.notification.showDeleted();
          this.loadServices();
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      }
    });
  }

  async onFileSelected(event: Event, serviceId: string): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      const service = this.services.find((e) => e.id === serviceId);
      if (!service) {
        this.notification.show(
          'Service must be provided',
          '',
          2000,
          'vui-notification-warning',
        );
        return;
      }

      try {
        await this.changeImage(serviceId, file);
        this.notification.showSaved();
        this.loadServices();
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
      }
    }
  }

  private async changeImage(serviceId: string, image: File) {
    try {
      const formData = new FormData();
      formData.append('image', image);
      await this.serviceService.changeImage(
        this.studio.id,
        serviceId,
        formData,
      );
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public async drop(event: any) {
    try {
      moveItemInArray(this.services, event.previousIndex, event.currentIndex);
      this.services = this.services.map((sc, index: number) => ({
        ...sc,
        sortOrder: index,
      }));
      await Promise.all(
        this.services.map((s) => this.serviceService.update(this.studio.id, s)),
      );
      this.notification.showSaved();
      this.loadServices();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public getServiceResponsibleEmployees(serviceId: string): UserRelationship[] {
    const employeeIds = new Set(
      this.serviceEmployees
        .filter((e) => e.serviceId === serviceId)
        .map((e) => e.employeeId),
    );
    return this.studioEmployees.filter((se) => employeeIds.has(se.id));
  }

  public onSelectService(id: string) {
    if (this.selectedServiceId !== id) {
      this.selectedServiceId = id;
      this.selectedExtras = false;
    }
  }
}
