import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslocoPipe } from '@jsverse/transloco';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { sortArray } from '../../../../../helper/array.helper';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { ClientServiceV2 } from '../../../../../models/client-service.model';
import { ServiceCatalog } from '../../../../../models/service-catalog.model';
import { ServiceExtra } from '../../../../../models/service-extra.model';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { Service } from '../../../../../models/service.model';
import { Studio } from '../../../../../models/studio.model';
import { User } from '../../../../../models/user.model';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { CustomerService } from '../../../../../services/customer.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { ServiceService } from '../../../../../services/service.service';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';
import { StudioService } from '../../../../../services/studio.service';
import { StudioStore } from '../../../../../services/studio.store';

type SortableServiceTypes =
  | ServiceCatalog[]
  | ServiceGroup[]
  | Service[]
  | ServiceExtra[];

@Component({
  selector: 'app-booking-add',
  imports: [
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    TranslocoPipe,
    AsyncPipe,
    MatSelectModule,
    MatDatepickerModule,
    MatTimepickerModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatInputModule,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './booking-add.component.html',
  styleUrl: './booking-add.component.scss',
})
export class BookingAddComponent implements OnInit {
  StudioPermission = StudioPermission;

  private readonly studioStore = inject(StudioStore);
  private readonly studioService = inject(StudioService);
  private readonly serviceService = inject(ServiceService);
  private readonly bookingService = inject(BookingService);
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly notification = inject(NotificationService);
  private readonly matDialogRef = inject(MatDialogRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly customerService = inject(CustomerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly deviceService = inject(DeviceService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  mobile$ = this.deviceService.isMobile$;

  form!: FormGroup;

  activeStudio!: Studio;
  employees: User[] = [];
  selectedEmployeeId: string = '';
  serviceCatalogs: ServiceCatalog[] = [];
  serviceGroups: ServiceGroup[] = [];
  services: Service[] = [];
  serviceExtras: ServiceExtra[] = [];
  bookingTypes: BookingType[] = [];
  selectedDate!: Date;
  servableServices: ClientServiceV2[] = [];
  foundCustomer: boolean = false;
  endPickerTimePossibleStart = '00:00';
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
      (e) => e.employee.id === this.selectedEmployeeId,
    );
    return servicesV2?.serviceCatalogs ?? [];
  }

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (activeStudio) {
        this.activeStudio = activeStudio;
        void this.loadEmployees();
        void this.loadServableServices();
        void this.loadBookingTypes();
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
      (e) => e.serviceCatalogId === serviceCatalogId,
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
      activeStudio.id,
    );

    const servicesEmployee = this.servableServices.find(
      (e) => e.employee.id === this.selectedEmployeeId,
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

    this.serviceCatalogs = sortArray(this.serviceCatalogs);
    this.serviceGroups = sortArray(this.serviceGroups);
    this.services = sortArray(this.services);
    this.serviceExtras = sortArray(this.serviceExtras);
  }

  private async loadBookingTypes() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.bookingTypes = await this.bookingTypeService.getByStudioId(
        activeStudio.id,
      );

      const canCreateCustomerBindingBooking =
        await this.studioRolePermissionService.hasPermission(
          StudioPermission.BOOKING_CREATE,
        );
      const canCreateNonCustomerBindingBooking =
        await this.studioRolePermissionService.hasPermission(
          StudioPermission.BOOKING_CREATE_OTHER,
        );

      this.bookingTypes = this.bookingTypes.filter((e) =>
        e.default
          ? canCreateCustomerBindingBooking
          : canCreateNonCustomerBindingBooking,
      );

      // TODO Role Permission release:
      // Remove those commented code
      // const managementRole = [
      //   StudioEmployeeRole.manager,
      //   StudioEmployeeRole.owner,
      // ].includes(currentRole);
      // const currentRole = this.studioEmployeeStore.currentRole();
      // if (!managementRole)
      //   this.bookingTypes = this.bookingTypes.filter((e) => e.internal);

      if (this.form && this.bookingTypes.length) {
        let defaultType;
        if (canCreateCustomerBindingBooking) {
          defaultType = this.bookingTypes.find((e) => e.default);
        } else {
          defaultType = this.bookingTypes.find((e) => e.internal);
        }

        defaultType ??= this.bookingTypes[0];

        this.form.patchValue({ bookingTypeId: defaultType.id });
      }
    }
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl(''),
      email: new FormControl(''),
      phone: new FormControl(''),
      notes: new FormControl(''),
      date: new FormControl(this.selectedDate, [Validators.required]),
      time: new FormControl(this.selectedDate, [Validators.required]),
      endDate: new FormControl(this.selectedDate, [Validators.required]),
      endTime: new FormControl(''),
      customerId: new FormControl(null),
      serviceIds: new FormControl(new Set(), [this.minSetSizeValidator(1)]),
      employeeId: new FormControl(this.selectedEmployeeId, [
        Validators.required,
      ]),
      bookingTypeId: new FormControl('', [Validators.required]),
      sendEmail: new FormControl(true),
    });

    this.form
      .get('phone')
      ?.valueChanges.pipe(
        takeUntilDestroyed(this.destroyRef),
        debounceTime(300),
        distinctUntilChanged(),
      )
      .subscribe((val: string) => this.searchCustomerByPhone(`${val}`));
  }

  private async searchCustomerByPhone(phone: string) {
    if (
      (await this.studioRolePermissionService.hasPermission(
        StudioPermission.CUSTOMER_CONTACT_READ,
      )) === false
    )
      return;
    if (!this.activeStudio || !phone?.length) return;

    const customer = await this.customerService.searchByPhone(
      this.activeStudio.id,
      phone,
    );
    if (customer) {
      this.form.patchValue(
        {
          customerId: customer.id,
          name: customer?.name ?? '',
          email: customer?.email ?? '',
        },
        { emitEvent: false },
      );
      this.foundCustomer = true;
    } else {
      this.form.patchValue(
        {
          customerId: null,
          name: '',
          email: '',
        },
        { emitEvent: false },
      );
      this.foundCustomer = false;
    }
  }

  private reValidateForm() {
    this.form.get('bookingTypeId')?.valueChanges.subscribe(() => {
      const dateControl = this.form.get('endDate');
      const timeControl = this.form.get('endTime');
      const serviceIdsControl = this.form.get('serviceIds');
      const sendEmailControl = this.form.get('sendEmail');
      dateControl?.patchValue(this.selectedDate);
      timeControl?.patchValue('');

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

      // Set endtime possible value from the start of start time only when it's not multiple date
      if (
        this.selectedBookingType?.flexibleTime &&
        this.selectedBookingType?.multi_days === false
      ) {
        const startTimeControl = this.form.get('time');

        if (startTimeControl?.value) {
          try {
            const startTime = new Date(startTimeControl?.value);
            this.endPickerTimePossibleStart = `${startTime.getHours()}:${startTime.getMinutes()}`;
          } catch {
            this.endPickerTimePossibleStart = '00:00';
          }
        } else {
          this.endPickerTimePossibleStart = `${this.selectedDate.getHours()}:${this.selectedDate.getMinutes()}`;
        }
      } else {
        this.endPickerTimePossibleStart = '00:00';
      }

      // Auto check `Send email` when booking type is normal (NOT flexible && NOT internal)
      sendEmailControl?.patchValue(!isFlexible && !isInternal);

      dateControl?.updateValueAndValidity();
      timeControl?.updateValueAndValidity();
      serviceIdsControl?.updateValueAndValidity();
      this.cdr.detectChanges();
    });

    this.form
      .get('time')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((startTime) => {
        // Set endtime possible value from the start of start time only when it's not multiple date
        try {
          startTime = new Date(startTime);
          if (
            this.selectedBookingType?.flexibleTime &&
            this.selectedBookingType?.multi_days === false &&
            startTime
          ) {
            this.endPickerTimePossibleStart = `${startTime.getHours()}:${startTime.getMinutes()}`;
          } else {
            this.endPickerTimePossibleStart = '00:00';
          }
        } catch {
          this.endPickerTimePossibleStart = '00:00';
        }
      });
  }

  public onRemoveServiceOrExtra(id: string) {
    this.serviceIds?.value.delete(id);
    this.serviceIds?.updateValueAndValidity();

    // If a service is removed, all its children must be removed
    const selectedService = this.services.find((s) => s.id === id);
    if (selectedService) {
      const childrenServiceExtras = this.serviceExtras.filter(
        (se) => se.serviceId === id,
      );
      childrenServiceExtras.forEach((se) =>
        this.serviceIds?.value.delete(se.id),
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
      const defaultBookingType = this.selectedBookingType?.default === true;
      await this.bookingService.create(
        this.activeStudio.id,
        this.makeCreateObject(),
        defaultBookingType,
      );
      this.notification.showSaved();
      this.matDialogRef.close(true);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private makeCreateObject() {
    let bookingEndTime = null;
    if (this.selectedBookingType?.flexibleTime) {
      bookingEndTime = this.combineDateAndTime(
        this.form.get('endDate')?.value,
        this.form.get('endTime')?.value,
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
        this.form.get('time')?.value,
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
