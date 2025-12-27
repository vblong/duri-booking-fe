import { Component, computed, effect, inject, untracked } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AppModule } from '../../../../../../app.module';
import { Studio } from '../../../../../../models/studio.model';
import {
  AvailableTimeslotsResponseObject,
  ClientBookingService,
} from '../../../../../../services/client-booking.service';
import { ClientBookingStore } from '../../../../../../services/client-booking.store';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioStore } from '../../../../../../services/studio.store';
import { WeekCalendarComponent } from '../../../../../ui/week-calendar/week-calendar.component';
import {
  BookingHour,
  HourSelectionComponent,
} from './hour-selection/hour-selection.component';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { UserRelationship } from '../../../../../../services/studio-employee.service';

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
  clientBookingStore = inject(ClientBookingStore);
  clientBookingService = inject(ClientBookingService);
  studioEmployeeStore = inject(StudioEmployeeStore);
  studioStore = inject(StudioStore);
  notification = inject(NotificationService);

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
  run: number = 0;

  readonly availabilityTrigger = computed(() => ({
    date: this.clientBookingStore.date(),
    studioId: this.studioStore.activeId(),
    serviceKey: this.selectedServicesId.join(','),
  }));

  constructor() {
    effect(() => {
      const trigger = this.availabilityTrigger();
      if (!trigger.date || !trigger.studioId || !trigger.serviceKey) return;
      this.studio = this.studioStore.getActive() as Studio;
      this.employees = this.studioEmployeeStore.employees();
      console.log('here 1', this.studioStore.activeId());
      console.log('here 2', this.employees);
      console.log('here 2.2', this.studioStore.activeId());
      console.log('here 3', this.clientBookingStore.date());
      this.markDates();
      this.getAvailableTimeslots();
      this.run += 1;
      console.log('this.run', this.run);
    });
    effect(() => {
      // if (
      //   this.selectedServicesId.length &&
      //   this.clientBookingStore.date() &&
      //   this.studioStore.activeId() &&
      //   this.studioEmployeeStore.employees().length &&
      //   JSON.stringify(this.employees) !==
      //     JSON.stringify(this.studioEmployeeStore.employees()) &&
      //   JSON.stringify(this.studio) !==
      //     JSON.stringify(this.studioStore.getActive()) &&
      //   this.run !== 0
      // ) {
      //   console.log('here 0', this.selectedServicesId);
      //   this.studio = this.studioStore.getActive() as Studio;
      //   this.employees = this.studioEmployeeStore.employees();
      //   console.log('here 1', this.studioStore.activeId());
      //   console.log('here 2', this.employees);
      //   console.log('here 2.2', this.studioStore.activeId());
      //   console.log('here 3', this.clientBookingStore.date());
      //   this.markDates();
      //   this.getAvailableTimeslots();
      //   this.run += 1;
      //   console.log('this.run', this.run);
      // }
    });

    effect(() => {
      const ee = this.clientBookingStore.currentServiceCatalogs();
      console.log('how about uuuuuuuuuuuuuuuuyyyyyyyyyyyyyyyyyyyyyy');
    });

    effect(() => {
      console.log('how about uuuuuuuuuuuuuuuu');
      const storedDateTime = this.clientBookingStore.dateTime();
      if (storedDateTime) this.initialWeekDate = storedDateTime;
    });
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
    // this.clientBookingStore.setIsLoadingTimeslot(true);
    console.log(1);
    if (this.invalidDate(this.clientBookingStore.date())) {
      this.allAvailableTimeSlots = [];
      this.selectableTimeslots = [];
      // this.clientBookingStore.setIsLoadingTimeslot(false);
      return;
    }
    console.log(2);
    const selectedDate = this.clientBookingStore.date();
    const excludeBookingIds: string[] = [];
    const employee = this.clientBookingStore.employee();
    console.log(3);
    if (!employee) {
      this.notification.showError('Error loading team member');
      return;
    }
    console.log(4);
    // const backendBooking = this.clientBookingStore.backendBooking();
    // console.log(5, backendBooking);
    // if (backendBooking) {
    //   console.log(51);
    //   excludeBookingIds.push(backendBooking?.id);
    // }
    if (this.selectedServicesId?.length) {
      console.log(6);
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
          eIds
        )
        .subscribe({
          next: (result: AvailableTimeslotsResponseObject[]) => {
            // console.log('999', result);
            // this.allAvailableTimeSlots = result ?? [];
            // const selectableTimeslots = [];
            // for (const ats of this.allAvailableTimeSlots) {
            //   for (const slot of ats.availableSlots) {
            //     selectableTimeslots.push({
            //       employeeId: ats.employeeId,
            //       time: slot,
            //     });
            //   }
            //   this.bookingsOfEmployees[ats.employeeId] = ats.numOfBookings;
            // }
            // this.selectableTimeslots = [...selectableTimeslots];
            // this.clientBookingStore.setIsLoadingTimeslot(false);
          },
          error: (_) => {
            // this.clientBookingStore.setIsLoadingTimeslot(false);
          },
        });
    } else {
      console.log(7);
      this.notification.show(
        'No services selected',
        '',
        5000,
        'vui-notification-error'
      );
      // this.clientBookingStore.setIsLoadingTimeslot(false);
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
    console.log('markDates callled');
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
