import { Component, inject, OnInit, signal } from '@angular/core';
import { AppModule } from '../../../../app.module';
import {
  ServiceCatalog,
  ServiceGroup,
} from '../../../../models/client-service.model';
import { ClientBookingStore } from '../../../../services/client-booking.store';
import { BasePageComponent } from '../../../ui/base-page/base-page.component';
import { FillDetailsComponent } from './components/fill-details/fill-details.component';
import { ServiceSelectionComponent } from './components/service-selection/service-selection.component';
import { TimeSelectionComponent } from './components/time-selection/time-selection.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientBookingService } from '../../../../services/client-booking.service';
import { NotificationService } from '../../../../services/notification.service';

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
  ],
  templateUrl: './client-booking.component.html',
  styleUrl: './client-booking.component.scss',
})
export class ClientBookingComponent implements OnInit {
  BOOKING_STATE = BOOKING_STATE;

  notification = inject(NotificationService);
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  route = inject(ActivatedRoute);
  router = inject(Router);

  readonly panelOpenState = signal(false);
  serviceState: ServiceCatalog[] = [];
  bookingState = BOOKING_STATE.SELECT_SERVICE;
  editBookingMode = false;
  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      if (params?.['action'] === 'edit') {
        if (
          this.clientBookingStore?.services() &&
          this.clientBookingStore?.backendBooking()
        ) {
          this.bookingState = BOOKING_STATE.SELECT_TIME;
          this.editBookingMode = true;
        }
      }
    });
  }
  someServiceSelected() {
    let result = false;
    this.serviceState.forEach((serviceCatalog: ServiceCatalog) => {
      serviceCatalog.serviceGroups.forEach((serviceGroup: ServiceGroup) => {
        if (serviceGroup.services.some((e) => e.selected)) result = true;
      });
    });
    return result;
  }

  onServiceStateChanged(serviceState: ServiceCatalog[]) {
    this.serviceState = serviceState;
    const selectedServicesCatalog: ServiceCatalog[] = [];
    this.serviceState.forEach((serviceCatalog: ServiceCatalog) => {
      const selectedServiceGroups: ServiceGroup[] = [];
      serviceCatalog.serviceGroups.forEach((serviceGroup: ServiceGroup) => {
        const selectedServices = serviceGroup.services.filter(
          (e) => e.selected
        );
        if (selectedServices.length) {
          selectedServiceGroups.push({
            ...serviceGroup,
            services: selectedServices,
          });
        }
      });

      if (selectedServiceGroups?.length) {
        selectedServicesCatalog.push({
          ...serviceCatalog,
          serviceGroups: selectedServiceGroups,
        });
      }
    });
    this.clientBookingStore.updateServices(selectedServicesCatalog);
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
}
