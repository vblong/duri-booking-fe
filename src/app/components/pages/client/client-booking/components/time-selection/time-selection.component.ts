import { Component, effect, inject, model, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { provideNativeDateAdapter } from '@angular/material/core';
import { HourSelectionComponent } from './hour-selection/hour-selection.component';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { WeekCalendarComponent } from '../../../../../ui/week-calendar/week-calendar.component';

@Component({
  selector: 'app-time-selection',
  imports: [AppModule, HourSelectionComponent, WeekCalendarComponent],
  templateUrl: './time-selection.component.html',
  styleUrl: './time-selection.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class TimeSelectionComponent {
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  isLoading = false;
  availableTimeSlots: string[] = [];
  selectedDate: Date = new Date();
  selectedTime: string = '';
  today = new Date();
  constructor() {
    effect(() => {
      if (
        this.clientBookingStore.services()?.length &&
        this.clientBookingStore.date()
      )
        this.getAvailableTimeslots();
    });
  }

  getAvailableTimeslots() {
    this.isLoading = true;
    const selectedServices = this.clientBookingStore.services();
    const selectedServicesIds: string[] = [];
    selectedServices.forEach((serviceCatalog) => {
      serviceCatalog.serviceGroups.forEach((serviceGroup) => {
        selectedServicesIds.push(
          ...serviceGroup.services.map((service) => service.id)
        );
      });
    });
    const selectedDate = this.clientBookingStore.date();
    if (selectedServicesIds?.length) {
      this.clientBookingService
        .getAvailableTimeSlot(selectedServicesIds, selectedDate)
        .subscribe(
          (result: { availableSlots: string[] }) => {
            this.availableTimeSlots = result.availableSlots;
            this.isLoading = false;
          },
          (err) => {
            this.isLoading = false;
          }
        );
    }
  }

  pastFilter = (d: Date | null): boolean => {
    if (!d) return false;
    return d >= this.today; // Allow today and future dates
  };

  onDateChanged(event: any) {
    if (event.date) {
      this.selectedDate = event.date;
      this.clientBookingStore.updateDate(this.selectedDate);
    }
  }

  onTimeSelected(time: string) {
    this.selectedTime = time;
    this.clientBookingStore.updateTime(time);
  }
}
