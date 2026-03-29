import { Component, effect, inject } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AppModule } from '../../../../../../app.module';
import { Studio } from '../../../../../../models/studio.model';
import {
  AvailableTimeslotsResponseObject,
  ClientBookingService,
} from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { UserRelationship } from '../../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { StudioSettingsStore } from '../../../../../../services/studio-settings.store';
import { StudioStore } from '../../../../../../services/studio.store';
import { WeekCalendarComponent } from '../../../../../ui/week-calendar/week-calendar.component';
import {
  BookingHour,
  HourSelectionComponent,
} from './hour-selection/hour-selection.component';

export interface SelectableTimeslot {
  time: string;
  employeeId: string;
}
@Component({
  selector: 'app-time-selection',
  imports: [AppModule, HourSelectionComponent, WeekCalendarComponent],
  templateUrl: './time-selection.component.html',
  styleUrl: './time-selection.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class TimeSelectionComponent {
  private readonly clientBookingStore = inject(ClientBookingStore);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly studioStore = inject(StudioStore);
  private readonly studioSettingStore = inject(StudioSettingsStore);
  private readonly notification = inject(NotificationService);

  employees: UserRelationship[] = [];
  initialWeekDate!: Date;
  closedDates: number[] = [];

  allAvailableTimeSlots: AvailableTimeslotsResponseObject[] = [];
  bookingsOfEmployees: { [key: string]: number } = {};
  selectableTimeslots: SelectableTimeslot[] = [];
  selectedDate: Date = new Date();
  selectedTime: string = '';
  today = new Date();
  studio!: Studio;

  constructor() {
    effect(() => {
      if (
        this.selectedServicesId.length &&
        this.studioStore.activeId() &&
        this.clientBookingStore.date() &&
        this.studioEmployeeStore.employees().length
      ) {
        this.studio = this.studioStore.getActive() as Studio;
        this.employees = this.studioEmployeeStore.employees();
        this.markDates();
        this.getAvailableTimeslots();
      }
    });

    effect(() => {
      const storedDateTime = this.clientBookingStore.dateTime();
      if (storedDateTime) this.initialWeekDate = storedDateTime;
    });
  }

  get maxBookableDateExceeded(): boolean {
    // Check studio settings for maxBookableDate
    const selectedDate = this.clientBookingStore.date();
    const maxBookableDates: number = Number.parseInt(
      this.studioSettingStore.getSetting('maxBookableDate')?.value ?? '90',
    );
    const farthestDate = new Date();
    farthestDate.setDate(farthestDate.getDate() + maxBookableDates);
    farthestDate.setHours(0, 0, 0, 0);
    return selectedDate > farthestDate;
  }

  get selectedServicesId(): string[] {
    const selectedServices = this.clientBookingStore.currentServiceCatalogs();
    const selectedServicesIds: Set<string> = new Set();
    selectedServices.forEach((serviceCatalog) => {
      serviceCatalog.serviceGroups.forEach((serviceGroup) => {
        serviceGroup.services.forEach((s) => {
          if (s.selected) selectedServicesIds.add(s.id);
          s.serviceExtras?.forEach((se) => {
            if (se.selected) selectedServicesIds.add(se.id);
          });
        });
      });
    });
    return Array.from(selectedServicesIds);
  }

  getAvailableTimeslots() {
    if (this.maxBookableDateExceeded) {
      this.allAvailableTimeSlots = [];
      this.selectableTimeslots = [];
      this.clientBookingStore.setIsLoadingTimeslot(false);
      return;
    }

    this.clientBookingStore.setIsLoadingTimeslot(true);
    if (this.invalidDate(this.clientBookingStore.date())) {
      this.allAvailableTimeSlots = [];
      this.selectableTimeslots = [];
      this.clientBookingStore.setIsLoadingTimeslot(false);
      return;
    }
    const selectedDate = this.clientBookingStore.date();
    const excludeBookingIds: string[] = [];
    const employee = this.clientBookingStore.employee();
    if (!employee) {
      this.notification.showError('Error loading team member');
      return;
    }
    const backendBooking = this.clientBookingStore.backendBooking();
    if (backendBooking) {
      excludeBookingIds.push(backendBooking?.id);
    }
    if (this.selectedServicesId?.length) {
      let eIds: string[] =
        employee.id === '0'
          ? this.employees.filter((e) => e.id !== '0').map((e) => e.id)
          : [employee.id];
      this.clientBookingService
        .getAvailableTimeSlot(
          this.studio.id,
          this.selectedServicesId,
          selectedDate,
          excludeBookingIds,
          employee.id,
          eIds,
        )
        .subscribe({
          next: (result: AvailableTimeslotsResponseObject[]) => {
            this.allAvailableTimeSlots = result ?? [];
            const selectableTimeslots = [];
            for (const ats of this.allAvailableTimeSlots) {
              for (const slot of ats.availableSlots) {
                selectableTimeslots.push({
                  employeeId: ats.employeeId,
                  time: slot,
                });
              }
              this.bookingsOfEmployees[ats.employeeId] = ats.numOfBookings;
            }
            this.selectableTimeslots = [...selectableTimeslots];
            this.clientBookingStore.setIsLoadingTimeslot(false);
          },
          error: (_) => {
            this.clientBookingStore.setIsLoadingTimeslot(false);
          },
        });
    } else {
      this.notification.show(
        'No services selected',
        '',
        5000,
        'vui-notification-error',
      );
      this.clientBookingStore.setIsLoadingTimeslot(false);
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

  onTimeSelected(timeslot: BookingHour) {
    this.selectedTime = timeslot.time;
    this.clientBookingStore.updateTime(timeslot.time);
    const currentSelectedEmployee = this.clientBookingStore.employee();
    if (currentSelectedEmployee?.id === '0' || !currentSelectedEmployee) {
      this.clientBookingStore.updateAutoAssignedEmployeeId(timeslot.employeeId);
    }
  }

  private invalidDate(date: Date) {
    const now = new Date(); // Current date & time
    now.setHours(0, 0, 0, 0); // Normalize to midnight for date-only comparison

    const inputDate = new Date(date);
    inputDate.setHours(0, 0, 0, 0); // Normalize to midnight

    const isPast = inputDate < now;
    const dayOfWeek = inputDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const isClosedDate = this.closedDates.includes(dayOfWeek);
    return isPast || isClosedDate;
  }

  markDates() {
    const marks = new Set<number>();
    const CLOSED_TIME = '00:00:00';
    if (
      this.studio.mondayOpeningTime === CLOSED_TIME &&
      this.studio.mondayClosingTime === CLOSED_TIME
    )
      marks.add(1);
    if (
      this.studio.tuesdayOpeningTime === CLOSED_TIME &&
      this.studio.tuesdayClosingTime === CLOSED_TIME
    )
      marks.add(2);
    if (
      this.studio.wednesdayOpeningTime === CLOSED_TIME &&
      this.studio.wednesdayClosingTime === CLOSED_TIME
    )
      marks.add(3);
    if (
      this.studio.thursdayOpeningTime === CLOSED_TIME &&
      this.studio.thursdayClosingTime === CLOSED_TIME
    )
      marks.add(4);
    if (
      this.studio.fridayOpeningTime === CLOSED_TIME &&
      this.studio.fridayClosingTime === CLOSED_TIME
    )
      marks.add(5);
    if (
      this.studio.saturdayOpeningTime === CLOSED_TIME &&
      this.studio.saturdayClosingTime === CLOSED_TIME
    )
      marks.add(6);
    if (
      this.studio.sundayOpeningTime === CLOSED_TIME &&
      this.studio.sundayClosingTime === CLOSED_TIME
    )
      marks.add(0);
    this.closedDates = Array.from(marks);
  }
}
