import {
  Component,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppModule } from '../../../../app.module';
import { BookingType } from '../../../../models/booking-type.model';
import {
  ClientService,
  ClientServiceCatalog,
  ClientServiceExtra,
  ClientServiceGroup,
} from '../../../../models/client-service.model';
import { Studio } from '../../../../models/studio.model';
import { User } from '../../../../models/user.model';
import { TimeFormatPipePipe } from '../../../../pipes/time-format-pipe.pipe';
import { BookingTypeService } from '../../../../services/booking-type.service';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { NotificationService } from '../../../../services/notification.service';
import { ServiceService } from '../../../../services/service.service';
import { StudioEmployeeService } from '../../../../services/studio-employee.service';
import { StudioService } from '../../../../services/studio.service';
import { StudioStore } from '../../../../services/studio.store';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { FillDetailsComponent } from './components/fill-details/fill-details.component';
import { ServiceSelectionComponent } from './components/service-selection/service-selection.component';
import { TimeSelectionComponent } from './components/time-selection/time-selection.component';
import { HttpClient } from '@angular/common/http';
import { loadScript } from '@paypal/paypal-js';
import { environment } from '../../../../../environments/environment';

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
  environment = environment;
  studioEmployeeService = inject(StudioEmployeeService);
  studioStore = inject(StudioStore);
  studioService = inject(StudioService);
  notification = inject(NotificationService);
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  bookingTypeService = inject(BookingTypeService);
  serviceService = inject(ServiceService);
  http = inject(HttpClient);

  route = inject(ActivatedRoute);
  router = inject(Router);

  @ViewChild('paypal') paypal!: ElementRef;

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

  get unOperatedStudio() {
    return this.bookingTypeId === '' || this.employeeId === '';
  }

  get canGoNext() {
    let canGo = false;
    if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_SERVICE
    ) {
      canGo = this.someServiceSelected();
    } else if (
      this.bookingStates[this.currentBookingStateIndex] ===
      BOOKING_STATE.SELECT_TIME
    ) {
      canGo = this.clientBookingStore.time() !== '';
    }

    return (
      this.currentBookingStateIndex < this.bookingStates.length - 1 && canGo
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
      const selectedServices: ClientService[] = [];
      const selectedServiceExtras: ClientServiceExtra[] = [];
      this.clientBookingStore.services().forEach((serviceCatalog) => {
        serviceCatalog.serviceGroups.forEach((serviceGroup) => {
          selectedServices.push(
            ...serviceGroup.services.filter((s) => s.selected)
          );
        });
      });
      selectedServices.forEach((s) =>
        selectedServiceExtras.push(
          ...(s?.serviceExtras?.filter((se) => se.selected) ?? [])
        )
      );
      const customerDetails = this.clientBookingStore.customerDetails();
      this.clientBookingService
        .makeBooking(
          customerDetails?.name,
          customerDetails?.email,
          customerDetails?.phone,
          customerDetails?.notes,
          date,
          [
            ...selectedServices.map((s) => s.id),
            ...selectedServiceExtras.map((se) => se.id),
          ],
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
            const serviceExtraIds =
              service.serviceExtras?.map((se) => se.id) ?? [];
            this.clientBookingStore.toggleService(
              serviceGroup.id,
              service.id,
              serviceExtraIds,
              true
            );
          });
        }
      );
    });
    this.backendServicesMapped = true;
  }

  public testPaypal() {
    this.loadPaypalScript();
  }

  async loadPaypalScript() {
    let paypal;
    try {
      paypal = await loadScript({
        currency: 'EUR',
        clientId:
          'AZcb5zwOB_uTwjpY9_jpYPAdwwvreFMuFAC1heUbZFqzQRBp66B1-5-WeFhlKpkpnlkRfK0KRuqkHz49',
      });
    } catch (error) {
      console.error('failed to load the PayPal JS SDK script', error);
    }
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (paypal) {
      try {
        await paypal
          .Buttons?.({
            createOrder: (data: any, actions: any) => {
              return fetch(`${this.environment.apiUrl}paypal/create-order`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                  value: 10,
                }),
              })
                .then((response) => response.json())
                .then((order) => order.id);
            },
            onApprove: (data: any, actions: any) => {
              return fetch(`${this.environment.apiUrl}paypal/capture-order`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({ orderID: data.orderID }),
              })
                .then((response) => response.json())
                .then((details) => {
                  this.notification.show(
                    'Thank you for your purchase!',
                    '',
                    10000,
                    'vui-notification-success'
                  );
                  // this.authService.me().subscribe();
                });
            },
            onError: (err: any) => {
              console.error(err);
              this.notification.showHttpErrorResponse(err);
            },
          })

          .render('#paypal-button-container');

        // 3. Trigger popup manually
        const container = document.querySelector(
          '#hidden-paypal-container'
        ) as HTMLElement;
        const button = container.querySelector(
          'div > div > button'
        ) as HTMLButtonElement;
        console.log('found any button?', button);
        button.click();
      } catch (error) {
        console.error('failed to render the PayPal Buttons', error);
      }
    }
  }

  scrollToPaypal() {
    this.paypal.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }
}
