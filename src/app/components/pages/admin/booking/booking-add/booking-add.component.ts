import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { AppModule } from '../../../../../app.module';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  MatDateFormats,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { StudioStore } from '../../../../../services/studio.store';
import { User } from '../../../../../models/user.model';
import { StudioService } from '../../../../../services/studio.service';
import { ServiceCatalogService } from '../../../../../services/service-catalog.service';
import { ServiceCatalog } from '../../../../../models/service-catalog.model';
import { ServiceGroup } from '../../../../../models/service-group.model';
import { Service } from '../../../../../models/service.model';
import { ServiceExtra } from '../../../../../models/service-extra.model';
import { ServiceGroupService } from '../../../../../services/service-group.service';
import { ServiceService } from '../../../../../services/service.service';
import { ServiceExtraService } from '../../../../../services/service-extra.service';
import { BookingService } from '../../../../../services/booking.service';
import { NotificationService } from '../../../../../services/notification.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BookingType } from '../../../../../models/booking-type.model';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingTypeService } from '../../../../../services/booking-type.service';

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
  serviceCatalogs: ServiceCatalog[] = [];
  serviceGroups: ServiceGroup[] = [];
  services: Service[] = [];
  serviceExtras: ServiceExtra[] = [];
  bookingTypes: BookingType[] = [];
  selectedDate!: Date;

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

  constructor() {
    effect(() => {
      if (this.studioStore.activeId()) {
        this.loadEmployees();
        this.loadServiceCatalogs();
        this.loadBookingTypes();
      }
    });
  }

  ngOnInit(): void {
    this.selectedDate = this.dialogData.date;
    this.selectedDate.setMinutes(0);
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
      if (this.form && this.employees.length) {
        this.form.patchValue({
          employeeId: this.employees[0].id,
        });
      }
    }
  }

  private async loadServiceCatalogs() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      const serviceCatalogs = await this.serviceCatalogService.getAll(
        activeStudio.id
      );
      this.serviceCatalogs = [
        ...serviceCatalogs.filter(
          (sc) => !this.serviceCatalogs.map((ssc) => ssc.id).includes(sc.id)
        ),
      ];
      this.serviceCatalogs.forEach((sc) => this.loadServiceGroups(sc));
    }
  }

  private async loadBookingTypes() {
    const activeStudio = this.studioStore.getActive();
    if (activeStudio) {
      this.bookingTypes = await this.bookingTypeService.getByStudioId(
        activeStudio.id
      );
      if (this.form && this.bookingTypes.length) {
        const defaultType =
          this.bookingTypes.find((e) => !e.flexibleTime && !e.internal) ??
          this.bookingTypes[0];
        this.form.patchValue({ bookingTypeId: defaultType.id });
      }
    }
  }

  private async loadServiceGroups(serviceCatalog: ServiceCatalog) {
    const serviceGroups = await this.serviceGroupService.getByServiceCatalogId(
      serviceCatalog.id
    );
    const existingServiceGroupIds = this.serviceGroups.map((sg) => sg.id);
    this.serviceGroups = [
      ...this.serviceGroups,
      ...serviceGroups.filter((sg) => !existingServiceGroupIds.includes(sg.id)),
    ];
    serviceGroups.forEach((sg) => this.loadServices(sg));
  }

  private async loadServices(serviceGroup: ServiceGroup) {
    const services = await this.serviceService.getByServiceGroupId(
      serviceGroup.id
    );
    this.services = [
      ...this.services,
      ...services.filter(
        (s) => !this.services.map((ss) => ss.id).includes(s.id)
      ),
    ];

    services.forEach((s) => this.loadServiceExtras(s));
  }

  private async loadServiceExtras(service: Service) {
    const serviceExtras =
      await this.serviceExtraService.getServiceExtraByServiceId(service.id);
    this.serviceExtras = [
      ...this.serviceExtras,
      ...serviceExtras.filter(
        (se) => !this.serviceExtras.map((sse) => sse.id).includes(se.id)
      ),
    ];
  }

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
      employeeId: new FormControl('', [Validators.required]),
      bookingTypeId: new FormControl('', [Validators.required]),
      sendEmail: new FormControl(true),
    });
  }

  private reValidateForm() {
    this.form.get('bookingTypeId')?.valueChanges.subscribe(() => {
      const dateControl = this.form.get('endDate');
      const timeControl = this.form.get('endTime');
      const serviceIdsControl = this.form.get('serviceIds');
      if (this.selectedBookingType?.flexibleTime) {
        dateControl?.addValidators([Validators.required]);
        timeControl?.addValidators([Validators.required]);
        serviceIdsControl?.removeValidators([this.minSetSizeValidator(1)]);
      } else {
        dateControl?.removeValidators([Validators.required]);
        timeControl?.removeValidators([Validators.required]);
        serviceIdsControl?.addValidators([this.minSetSizeValidator(1)]);
      }

      const phoneControl = this.form.get('phone');
      const sendEmailControl = this.form.get('sendEmail');

      if (this.selectedBookingType?.internal) {
        phoneControl?.setValidators(null);
        serviceIdsControl?.setValidators(null);
        sendEmailControl?.patchValue(false);
      } else {
        phoneControl?.setValidators([Validators.required]);
        serviceIdsControl?.setValidators([this.minSetSizeValidator(1)]);
        sendEmailControl?.patchValue(true);
      }

      dateControl?.updateValueAndValidity();
      timeControl?.updateValueAndValidity();
      phoneControl?.updateValueAndValidity();
      serviceIdsControl?.updateValueAndValidity();
      this.cdr.detectChanges();
    });
  }

  public onRemoveServiceOrExtra(id: string) {
    this.serviceIds?.value.delete(id);
    this.serviceIds?.updateValueAndValidity();
  }

  public onAddServiceOrExtra(id: string) {
    this.serviceIds?.value.add(id);
    this.serviceIds?.updateValueAndValidity();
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
