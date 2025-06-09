import { Component, effect, inject, model, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { provideNativeDateAdapter } from '@angular/material/core';
import { HourSelectionComponent } from './hour-selection/hour-selection.component';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { ClientBookingService } from '../../../../../../services/client-booking.service';
import { WeekCalendarComponent } from '../../../../../ui/week-calendar/week-calendar.component';
import { NotificationService } from '../../../../../../services/notification.service';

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
  notification = inject(NotificationService);

  isLoading = false;
  availableTimeSlots: string[] = [];
  selectedDate: Date = new Date();
  selectedTime: string = '';
  today = new Date();
  constructor() {
    effect(() => {
      if (this.selectedServicesId.length && this.clientBookingStore.date()) {
        this.getAvailableTimeslots();
      }
    });
  }

  get selectedServicesId(): string[] {
    const selectedServices = this.clientBookingStore.services();
    const selectedServicesIds: string[] = [];
    selectedServices.forEach((serviceCatalog) => {
      serviceCatalog.serviceGroups.forEach((serviceGroup) => {
        selectedServicesIds.push(
          ...serviceGroup.services
            .filter((s) => s.selected)
            .map((service) => service.id)
        );
      });
    });
    return selectedServicesIds;
  }

  getAvailableTimeslots() {
    this.isLoading = true;

    if (this.invalidDate(this.clientBookingStore.date())) {
      this.availableTimeSlots = [];
      this.isLoading = false;
      return;
    }

    const selectedDate = this.clientBookingStore.date();
    if (this.selectedServicesId?.length) {
      this.clientBookingService
        .getAvailableTimeSlot(this.selectedServicesId, selectedDate)
        .subscribe(
          (result: { availableSlots: string[] }) => {
            this.availableTimeSlots = result.availableSlots;
            this.isLoading = false;
          },
          (err) => {
            this.isLoading = false;
          }
        );
    } else {
      this.notification.show(
        'No services selected',
        '',
        5000,
        'vui-notification-error'
      );
      this.isLoading = false;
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

  private invalidDate(date: Date) {
    const now = new Date(); // Current date & time
    now.setHours(0, 0, 0, 0); // Normalize to midnight for date-only comparison

    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0); // Normalize to midnight

    const isPast = inputDate < now;
    const dayOfWeek = inputDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const isMonday = dayOfWeek === 1;
    const isSunday = dayOfWeek === 0;

    return isPast || isMonday || isSunday;
  }
}
