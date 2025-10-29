import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { ServiceCatalog } from '../../../../../models/service-catalog.model';
import { ServiceExtra } from '../../../../../models/service-extra.model';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { Service } from '../../../../../models/service.model';
import { User } from '../../../../../models/user.model';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceCatalogService } from '../../../../../services/service-catalog.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { ServiceService } from '../../../../../services/service.service';
import { StudioService } from '../../../../../services/studio.service';
import { StudioStore } from '../../../../../services/studio.store';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';
import { ClientServiceV2 } from '../../../../../models/client-service.model';

@Component({
  selector: 'app-booking-add',
  imports: [AppModule],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './booking-add.component.html',
  styleUrl: './booking-add.component.scss',
})
export class BookingAddComponent implements OnInit {
  studioStore = inject(StudioStore);
  studioService = inject(StudioService);
  studioEmployeeStore = inject(StudioEmployeeStore);
  serviceCatalogService = inject(ServiceCatalogService);
  serviceGroupService = inject(ServiceGroupService);
  serviceService = inject(ServiceService);
  serviceExtraService = inject(ServiceExtraService);
  bookingService = inject(BookingService);
  bookingTypeService = inject(BookingTypeService);
  notification = inject(NotificationService);
  matDialogRef = inject(MatDialogRef);
  cdr = inject(ChangeDetectorRef);
  dialogData = inject(MAT_DIALOG_DATA);

  form!: FormGroup;

  employees: User[] = [];
  selectedEmployeeId: string = '';
  serviceCatalogs: ServiceCatalog[] = [];
  serviceGroups: ServiceGroup[] = [];
  services: Service[] = [];
  serviceExtras: ServiceExtra[] = [];
  bookingTypes: BookingType[] = [];
  selectedDate!: Date;
  servableServices: ClientServiceV2[] = [];

  expandedServiceGroup = '';

  public get selectedBookingType() {
    const bookingTypeId = this.form.get('bookingTypeId')?.value;
    return this.bookingTypes.find((e) => e.id === bookingTypeId);
  }

  get bookingDate() {
    if (!this.selectedDate) return '';
    return formatDate(this.selectedDate, 'dd.MM.yyyy');
  }

  get serviceIds() {
    return this.form.get('serviceIds');
  }

  get selectedServiceIds() {
    return this.serviceIds?.value;
  }

  get showServiceIdsHint() {
    return (
      !this.selectedBookingType?.flexibleTime && !this.selectedServiceIds?.size
    );
  }

  get employeeName() {
    return (
      this.employees.find((e) => e.id === this.selectedEmployeeId)?.name ??
      'Unknown'
    );
  }

  get servableServicesOfEmployee() {
    const servicesV2 = this.servableServices.find(
      (e) => e.employee.id === this.selectedEmployeeId
    );
    return servicesV2?.serviceCatalogs ?? [];
  }

  constructor() {
    effect(() => {
      if (this.studioStore.activeId()) {
        this.loadEmployees();
        // this.loadServiceCatalogs();
        this.loadServableServices();
        this.loadBookingTypes();
      }
    });
  }

  ngOnInit(): void {
    this.selectedDate = this.dialogData.date;
    this.selectedDate.setMinutes(0);
    this.selectedEmployeeId = this.dialogData.employeeId;
    this.createForm();
    this.reValidateForm();
  }

  public getServiceGroups(serviceCatalogId: string) {
    return this.serviceGroups.filter(
      (e) => e.serviceCatalogId === serviceCatalogId
    );
  }

  public getServices(serviceGroupId: string) {
    return this.services.filter((e) => e.serviceGroupId === serviceGroupId);
  }

  public getServiceExtras(serviceId: string) {
    return this.serviceExtras.filter((e) => e.serviceId === serviceId);
  }

  private async loadEmployees() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.employees = await this.studioService.getEmployees(activeStudio);
    }
  }

  private async loadServableServices() {
    const activeStudio = this.studioStore.getActive();
    if (!activeStudio) {
      this.notification.showError('Studio not found');
      return;
    }
    this.servableServices = await this.serviceService.getServicesByStudioV2(
      activeStudio.id
    );

    const servicesEmployee = this.servableServices.find(
      (e) => e.employee.id === this.selectedEmployeeId
    );
    if (!servicesEmployee) return;

    for (const sc of servicesEmployee.serviceCatalogs) {
      this.serviceCatalogs.push({ ...sc } as any);
      for (const sg of sc.serviceGroups) {
        this.serviceGroups.push({ ...sg } as any);
        for (const s of sg.services) {
          this.services.push({ ...s } as any);
          for (const se of s?.serviceExtras ?? []) {
            this.serviceExtras.push({ ...se } as any);
          }
        }
      }
    }
  }

  // private async loadServiceCatalogs() {
  //   const activeStudio = this.studioStore.getActive();
  //   if (activeStudio) {
  //     const serviceCatalogs = await this.serviceCatalogService.getAll(
  //       activeStudio.id
  //     );
  //     this.serviceCatalogs = serviceCatalogs.filter(
  //       (sc) => !this.serviceCatalogs.map((ssc) => ssc.id).includes(sc.id)
  //     );
  //     this.serviceCatalogs.forEach((sc) => this.loadServiceGroups(sc));
  //   }
  // }

  private async loadBookingTypes() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.bookingTypes = await this.bookingTypeService.getByStudioId(
        activeStudio.id
      );
      const currentRole = this.studioEmployeeStore.currentRole();
      const managementRole = [
        StudioEmployeeRole.manager,
        StudioEmployeeRole.owner,
      ].includes(currentRole);
      if (!managementRole)
        this.bookingTypes = this.bookingTypes.filter((e) => e.internal);

      if (this.form && this.bookingTypes.length) {
        let defaultType;
        if (managementRole) {
          defaultType = this.bookingTypes.find(
            (e) => !e.flexibleTime && !e.internal
          );
        } else {
          defaultType = this.bookingTypes.find((e) => e.internal);
        }

        defaultType ??= this.bookingTypes[0];

        this.form.patchValue({ bookingTypeId: defaultType.id });
      }
    }
  }

  // private async loadServiceGroups(serviceCatalog: ServiceCatalog) {
  //   const serviceGroups = await this.serviceGroupService.getByServiceCatalogId(
  //     serviceCatalog.id
  //   );
  //   const existingServiceGroupIds = this.serviceGroups.map((sg) => sg.id);
  //   this.serviceGroups = [
  //     ...this.serviceGroups,
  //     ...serviceGroups.filter((sg) => !existingServiceGroupIds.includes(sg.id)),
  //   ];
  //   serviceGroups.forEach((sg) => this.loadServices(sg));
  // }

  // private async loadServices(serviceGroup: ServiceGroup) {
  //   const services = await this.serviceService.getByServiceGroupId(
  //     serviceGroup.id
  //   );
  //   this.services = [
  //     ...this.services,
  //     ...services.filter(
  //       (s) => !this.services.map((ss) => ss.id).includes(s.id)
  //     ),
  //   ];

  //   services.forEach((s) => this.loadServiceExtras(s));
  // }

  // private async loadServiceExtras(service: Service) {
  //   const serviceExtras =
  //     await this.serviceExtraService.getServiceExtraByServiceId(service.id);
  //   this.serviceExtras = [
  //     ...this.serviceExtras,
  //     ...serviceExtras.filter(
  //       (se) => !this.serviceExtras.map((sse) => sse.id).includes(se.id)
  //     ),
  //   ];
  //   console.log('so after loading all sc', this.serviceCatalogs);
  //   console.log('so after loading all sg', this.serviceGroups);
  //   console.log('so after loading all s', this.services);
  //   console.log('so after loading all se', this.serviceExtras);
  // }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl(''),
      email: new FormControl(''),
      phone: new FormControl(''),
      notes: new FormControl(''),
      date: new FormControl(this.selectedDate, [Validators.required]),
      time: new FormControl(this.selectedDate, [Validators.required]),
      endDate: new FormControl(this.selectedDate),
      endTime: new FormControl(''),
      customerId: new FormControl(null),
      serviceIds: new FormControl(new Set(), [this.minSetSizeValidator(1)]),
      employeeId: new FormControl(this.selectedEmployeeId, [
        Validators.required,
      ]),
      bookingTypeId: new FormControl('', [Validators.required]),
      sendEmail: new FormControl(true),
    });
  }

  private reValidateForm() {
    this.form.get('bookingTypeId')?.valueChanges.subscribe(() => {
      const dateControl = this.form.get('endDate');
      const timeControl = this.form.get('endTime');
      const serviceIdsControl = this.form.get('serviceIds');
      const sendEmailControl = this.form.get('sendEmail');

      const isFlexible: boolean | undefined =
        this.selectedBookingType?.flexibleTime;
      const isInternal: boolean | undefined =
        this.selectedBookingType?.internal;

      if (isFlexible) {
        dateControl?.setValidators([Validators.required]);
        timeControl?.setValidators([Validators.required]);
        serviceIdsControl?.setValidators(null);
      } else {
        dateControl?.setValidators(null);
        timeControl?.setValidators(null);
        serviceIdsControl?.setValidators([this.minSetSizeValidator(1)]);
      }

      // Auto check `Send email` when booking type is normal (NOT flexible && NOT internal)
      sendEmailControl?.patchValue(!isFlexible && !isInternal);

      dateControl?.updateValueAndValidity();
      timeControl?.updateValueAndValidity();
      serviceIdsControl?.updateValueAndValidity();
      this.cdr.detectChanges();
    });
  }

  public onRemoveServiceOrExtra(id: string) {
    this.serviceIds?.value.delete(id);
    this.serviceIds?.updateValueAndValidity();

    // If a service is removed, all its children must be removed
    const selectedService = this.services.find((s) => s.id === id);
    if (selectedService) {
      const childrenServiceExtras = this.serviceExtras.filter(
        (se) => se.serviceId === id
      );
      childrenServiceExtras.forEach((se) =>
        this.serviceIds?.value.delete(se.id)
      );
    }
  }

  public onAddServiceOrExtra(id: string) {
    this.serviceIds?.value.add(id);
    this.serviceIds?.updateValueAndValidity();

    // If a service extra is added, its parent service must be added
    const selectedServiceExtra = this.serviceExtras.find((se) => se.id === id);
    if (selectedServiceExtra) {
      this.serviceIds?.value.add(selectedServiceExtra.serviceId);
    }
  }

  public async onSave() {
    try {
      await this.bookingService.create(this.makeCreateObject());
      this.notification.showSaved();
      this.matDialogRef.close();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private makeCreateObject() {
    let bookingEndTime = null;
    if (this.selectedBookingType?.flexibleTime) {
      bookingEndTime = this.combineDateAndTime(
        this.form.get('endDate')?.value,
        this.form.get('endTime')?.value
      );
      this.form.get('serviceIds')?.patchValue(new Set());
    }
    this.form
      .get('sendEmail')
      ?.patchValue(this.form.get('email')?.value?.length > 0);
    return {
      ...this.form.value,
      phone: `${this.form.get('phone')?.value}`,
      serviceIds: Array.from(this.form.get('serviceIds')?.value),
      bookingTime: this.combineDateAndTime(
        this.form.get('date')?.value,
        this.form.get('time')?.value
      ),
      bookingEndTime: bookingEndTime,
    };
  }

  private combineDateAndTime(datePart: Date, timePart: Date): string {
    const combined = new Date(datePart);

    combined.setHours(timePart.getHours());
    combined.setMinutes(timePart.getMinutes());
    combined.setSeconds(timePart.getSeconds());
    combined.setMilliseconds(timePart.getMilliseconds());

    const dd = String(combined.getDate()).padStart(2, '0');
    const MM = String(combined.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const yyyy = combined.getFullYear();

    const HH = String(combined.getHours()).padStart(2, '0');
    const mm = String(combined.getMinutes()).padStart(2, '0');

    return `${dd}.${MM}.${yyyy} ${HH}:${mm}`;
  }

  private minSetSizeValidator(minSize: number): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (!(value instanceof Set)) return { natASet: true };
      return value.size >= minSize
        ? null
        : { minSetSize: { required: minSize, actual: value.size } };
    };
  }
}
