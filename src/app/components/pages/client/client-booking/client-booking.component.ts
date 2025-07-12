import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../app.module';
import {
  ClientServiceCatalog,
  ClientServiceGroup,
  ClientService,
} from '../../../../models/client-service.model';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { NotificationService } from '../../../../services/notification.service';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { FillDetailsComponent } from './components/fill-details/fill-details.component';
import { ServiceSelectionComponent } from './components/service-selection/service-selection.component';
import { TimeSelectionComponent } from './components/time-selection/time-selection.component';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { ServiceService } from '../../../../services/service.service';
import { BookingTypeService } from '../../../../services/booking-type.service';
import { BookingType } from '../../../../models/booking-type.model';
import { StudioService } from '../../../../services/studio.service';
import { StudioStore } from '../../../../services/studio.store';
import { StudioEmployeeService } from '../../../../services/studio-employee.service';
import { User } from '../../../../models/user.model';
import { Studio } from '../../../../models/studio.model';

export enum BOOKING_STATE {
  SELECT_EMPLOYEE,
  SELECT_SERVICE,
  SELECT_TIME,
  FILL_DETAILS,
  CONFIRM,
}
@Component({
  selector: 'app-client-booking',
  imports: [
    BasePageComponent,
    AppModule,
    ServiceSelectionComponent,
    TimeSelectionComponent,
    FillDetailsComponent,
    TimeFormatPipePipe,
  ],
  templateUrl: './client-booking.component.html',
  styleUrl: './client-booking.component.scss',
})
export class ClientBookingComponent implements OnInit {
  studioId: string = '000000000000000000000000000000000000'; // Henna nagelstudio
  BOOKING_STATE = BOOKING_STATE;

  studioEmployeeService = inject(StudioEmployeeService);
  studioStore = inject(StudioStore);
  studioService = inject(StudioService);
  notification = inject(NotificationService);
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  bookingTypeService = inject(BookingTypeService);
  serviceService = inject(ServiceService);

  route = inject(ActivatedRoute);
  router = inject(Router);

  readonly panelOpenState = signal(false);
  bookingStates = [
    BOOKING_STATE.SELECT_SERVICE,
    BOOKING_STATE.SELECT_TIME,
    BOOKING_STATE.FILL_DETAILS,
  ];
  currentBookingStateIndex = 0;

  serviceState: ClientServiceCatalog[] = [];
  bookingState = BOOKING_STATE.SELECT_SERVICE;
  editBookingMode = false;
  backendServicesMapped = false;
  bookingTypes: BookingType[] = [];
  bookingTypeId: string = '';
  employeeId: string = '';
  employees: User[] = [];
  studio: Studio | null = null;

  get canGoNext() {
    let stateCondition = false;
    if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_SERVICE
    ) {
      stateCondition = this.someServiceSelected();
    } else if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_TIME
    ) {
      stateCondition = this.clientBookingStore.time() !== '';
    } else if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.FILL_DETAILS
    ) {
    }

    return (
      this.currentBookingStateIndex < this.bookingStates.length - 1 &&
      stateCondition
    );
  }

  get canGoPrev() {
    let stateCondition = true;
    return this.currentBookingStateIndex && stateCondition;
  }

  get canBook() {
    let result = true;
    const userDetails = this.clientBookingStore.customerDetails();
    result =
      userDetails?.email?.length &&
      userDetails?.name?.length &&
      userDetails?.phone?.length;
    return result;
  }

  get totalDuration() {
    return this.clientBookingStore.totalDuration();
  }

  get totalPrice() {
    return this.clientBookingStore.totalPrice();
  }

  ngOnInit() {
    if (this.route?.snapshot?.firstChild?.params?.['id']) {
      this.router.navigateByUrl(
        `/confirm/${this.route?.snapshot?.firstChild?.params?.['id']}`
      );
    }

    this.route.queryParams.subscribe((params) => {
      if (params?.['action'] === 'edit') {
        if (
          this.clientBookingStore?.services() &&
          this.clientBookingStore?.backendBooking()
        ) {
          this.bookingState = BOOKING_STATE.SELECT_TIME;
          this.currentBookingStateIndex = 1;
          this.editBookingMode = true;
        }
      }
    });

    this.serviceService
      .getAllClientServicesByStudioId(this.studioId)
      .subscribe(() => {
        if (
          this.clientBookingStore.services().length &&
          this.editBookingMode &&
          !this.backendServicesMapped
        ) {
          this.toggleExistingBookingService();
        }
      });

    this.loadBookingTypes();
    this.loadEmployees();
    this.loadStudio();
  }

  async loadEmployees() {
    this.employees = await this.studioEmployeeService.getByStudioId(
      this.studioId
    );
    this.employeeId = this.employees?.[0]?.id ?? '';
  }

  async loadBookingTypes() {
    this.bookingTypes = await this.bookingTypeService.getByStudioId(
      this.studioId
    );
    this.bookingTypeId =
      this.bookingTypes.find((e) => !e.internal && !e.flexibleTime)?.id ?? '';
  }

  async loadStudio() {
    this.studio = await this.studioService.getStudioById(this.studioId);
  }

  someServiceSelected() {
    let result = false;
    this.clientBookingStore
      .services()
      .forEach((serviceCatalog: ClientServiceCatalog) => {
        serviceCatalog.serviceGroups.forEach(
          (serviceGroup: ClientServiceGroup) => {
            if (serviceGroup.services.some((e) => e.selected)) result = true;
          }
        );
      });
    return result;
  }

  changeBookingState(state: BOOKING_STATE) {
    this.bookingState = state;
  }

  onUpdateBooking() {
    const backendBooking = this.clientBookingStore.backendBooking();
    const date = this.clientBookingStore.date();
    const time = this.clientBookingStore.time()?.split(':');
    if (time?.length === 0 || !date || !backendBooking?.id) {
      return;
    }

    date.setHours(parseInt(time[0]), parseInt(time[1]));
    const yyyy = date.getFullYear();
    const MM = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');

    const bookingTime = `${yyyy}-${MM}-${dd} ${hh}:${mm}`;
    this.clientBookingService
      .editBookingTime(backendBooking?.id, bookingTime)
      .subscribe(
        (result) => {
          this.notification.show('Booking updated');
          this.router.navigate([`/confirm/${backendBooking?.id}`]);
        },
        (err) => {
          console.log('error', err);
          this.notification.showHttpErrorResponse(err);
        }
      );
  }

  onBook() {
    if (this.canBook) {
      const [hours, minutes] = this.clientBookingStore
        .time()
        .split(':')
        .map(Number);
      const date = this.clientBookingStore.date();
      date.setHours(hours, minutes, 0, 0);
      const serviceIds: string[] = [];
      this.clientBookingStore.services().forEach((serviceCatalog) => {
        serviceCatalog.serviceGroups.forEach((serviceGroup) => {
          serviceIds.push(
            ...serviceGroup.services
              .filter((s) => s.selected)
              .map((service) => service.id)
          );
        });
      });
      const customerDetails = this.clientBookingStore.customerDetails();
      this.clientBookingService
        .makeBooking(
          customerDetails?.name,
          customerDetails?.email,
          customerDetails?.phone,
          customerDetails?.notes,
          date,
          serviceIds,
          this.bookingTypeId,
          this.employeeId
        )
        .subscribe(
          (result: any) => {
            if (result?.id) this.router.navigate([`/confirm/${result?.id}`]);
            else {
              this.router.navigate(['/']);
              this.notification.show(
                'Your booking has been confirmed! Please check your email'
              );
            }
          },
          (error) => {
            this.notification.showWarnResponse(
              'The selected time is not available'
            );
          }
        );
    } else {
      this.notification.show('Something went wrong');
    }
  }

  toggleExistingBookingService() {
    const bookingServices = this.clientBookingStore.backendBooking();
    const serviceCatalogs: ClientServiceCatalog[] =
      bookingServices?.serviceCatalogs ?? [];
    serviceCatalogs.forEach((serviceCatalog: ClientServiceCatalog) => {
      serviceCatalog.serviceGroups.forEach(
        (serviceGroup: ClientServiceGroup) => {
          serviceGroup.services.forEach((service: ClientService) => {
            this.clientBookingStore.toggleService(serviceGroup.id, service.id);
          });
        }
      );
    });
    this.backendServicesMapped = true;
  }
}
