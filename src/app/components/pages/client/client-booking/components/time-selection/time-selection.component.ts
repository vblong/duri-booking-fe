import { Component, effect, inject, model, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { provideNativeDateAdapter } from '@angular/material/core';
import { HourSelectionComponent } from './hour-selection/hour-selection.component';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { ClientBookingService } from '../../../../../../services/client-booking.service';

@Component({
  selector: 'app-time-selection',
  imports: [AppModule, HourSelectionComponent],
  templateUrl: './time-selection.component.html',
  styleUrl: './time-selection.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class TimeSelectionComponent {
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  isLoading = false;
  availableTimeSlots: Date[] = [];
  selectedDate: Date | null = new Date();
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
            this.availableTimeSlots = result.availableSlots.map(
              (timeslotStr) => new Date(timeslotStr)
            );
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

  onDateChanged() {
    if (this.selectedDate) {
      this.availableTimeSlots = [];
      this.clientBookingStore.updateDate(this.selectedDate);
    }
  }

  onTimeSelected(time: string) {
    this.selectedTime = time;
    this.clientBookingStore.updateTime(time);
  }
}
