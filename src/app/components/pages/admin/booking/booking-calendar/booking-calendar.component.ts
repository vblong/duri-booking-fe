import {
  AfterViewInit,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { CalendarComponent } from '@schedule-x/angular';
import { createCalendar, createViewWeek } from '@schedule-x/calendar';
import { createCalendarControlsPlugin } from '@schedule-x/calendar-controls';
import { createEventsServicePlugin } from '@schedule-x/events-service';

import { AppModule } from '../../../../../app.module';
import { WEEKDATES_LOWERCASE } from '../../../../../constants';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { Studio } from '../../../../../models/studio.model';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioStore } from '../../../../../services/studio.store';
import { CALENDAR_BOOKING_COLORS } from './calendar-booking-colors';
import { PinchZoomDirective } from '../../../../../directives/pinch-zoom.directive';

export interface ScheduleXEvent {
  id: any;
  title: any;
  start: string;
  end: string;
  description?: string;
  location?: string;
  people?: string[];
  calendarId?: string;
}

@Component({
  selector: 'app-booking-calendar',
  imports: [AppModule, CalendarComponent, PinchZoomDirective],
  templateUrl: './booking-calendar.component.html',
  styleUrl: './booking-calendar.component.scss',
})
export class BookingCalendarComponent implements AfterViewInit {
  private readonly studioStore = inject(StudioStore);
  private readonly bookingService = inject(BookingService);
  private readonly notification = inject(NotificationService);
  private readonly bookingTypeService = inject(BookingTypeService);

  calendarApp: any;
  allBookingTypes: BookingType[] = [];
  activeStudio!: Studio;
  eventIds: Set<string> = new Set();

  @Input() bookings: any[] = [];
  @Output() dateSelected: EventEmitter<Date> = new EventEmitter();
  @Output() bookingIdSelected: EventEmitter<string> = new EventEmitter();

  MIN_ZOOM = -250;
  MAX_ZOOM = 1000;
  ZOOM_SPEED = 50;
  ZOOM = -250;

  get calendarGridHeight() {
    return window.innerHeight + this.ZOOM;
  }

  calendarControl = createCalendarControlsPlugin();

  get currentWeek(): { start: string; end: string } {
    return this.calendarApp.calendarControls.getRange();
  }

  public ngAfterViewInit(): void {
    this.init();
    this.createCalendar();
  }

  public reloadBookings() {
    this.loadBookings();
  }

  private async init(): Promise<void> {
    await this.loadStudio();
    await this.loadBookingTypes();
    this.loadBookings();
  }

  private changeDate(input: string) {
    if (input) {
      const parts = input.split('-');
      if (parts.length < 3) {
        this.notification.showWarnResponse('Error processing date');
        return;
      }
      this.loadBookings();
    }
  }

  private async loadStudio() {
    if (this.studioStore.activeId()) {
      const active = this.studioStore
        .studios()
        .find((s) => s.id === this.studioStore.activeId());
      if (active) this.activeStudio = active;
      return Promise.resolve(true);
    }
    return Promise.resolve(false);
  }

  private async loadBookingTypes() {
    this.allBookingTypes = await this.bookingTypeService.getByStudioId(
      this.activeStudio.id
    );
    return Promise.resolve(true);
  }

  private async loadBookings() {
    if (!this.currentWeek) {
      this.notification.showWarnResponse('Cant find current week');
      return;
    }
    this.bookings = await this.bookingService.getBookingByDateStr(
      this.currentWeek.start.split(' ')[0],
      this.currentWeek.end.split(' ')[0]
    );
    const events = this.calendarBookingEvents();
    this.addEvents(events);
  }

  public removeEvents(eventId: string) {
    this.calendarApp.eventsService.remove(eventId);
  }

  private addEvents(events: ScheduleXEvent[]) {
    events.forEach((e) => {
      if (!this.eventIds.has(e.id)) {
        this.calendarApp.eventsService.add(e);
        this.eventIds.add(e.id);
      } else {
        this.calendarApp.eventsService.update(e);
      }
    });
  }

  private createCalendar() {
    const minMaxBusinessHours = this.getMinMaxOpeningTime();
    const thisComponent = this;
    this.calendarApp = createCalendar({
      calendars: CALENDAR_BOOKING_COLORS,
      dayBoundaries: {
        start: minMaxBusinessHours[0],
        end: minMaxBusinessHours[1],
      },
      weekOptions: {
        gridHeight: this.calendarGridHeight,
      },
      events: [],
      selectedDate: formatDate(new Date(), 'yyyy-MM-dd'),
      views: [createViewWeek()],
      callbacks: {
        onEventClick(event, e) {
          const id: string = event.id as string;
          if (id.length) thisComponent.bookingIdSelected.emit(id);
        },
        onClickDateTime(dateTime, e) {
          const asDate = new Date(dateTime);
          thisComponent.dateSelected.emit(asDate);
        },
        onSelectedDateUpdate(date) {
          thisComponent.changeDate(date);
        },
        onRangeUpdate() {
          thisComponent.loadBookings();
        },
      },
      plugins: [createEventsServicePlugin(), this.calendarControl],
    });
  }

  private calendarBookingEvents(): ScheduleXEvent[] {
    const xCalendarFormat = (datetime: string) => {
      const lastIdx = datetime.lastIndexOf(':00');
      return lastIdx === datetime.length - 3 ? datetime.slice(0, -3) : datetime;
    };

    return this.bookings.map((booking) => {
      const start = booking.bookingTime;
      let end = booking.bookingEndTime;

      if (!end) {
        const duration = booking.bookingDurationInMinutes ?? 0;
        const endDate = new Date(start);
        endDate.setMinutes(endDate.getMinutes() + duration);
        end = formatDate(endDate, 'yyyy-MM-dd hh:mm');
      }
      const isBookingInternal = booking.serviceCatalogs.length === 0;
      let calendarId = isBookingInternal ? 'block' : booking.status;
      if (booking.customerNotes?.length && calendarId === 'open')
        calendarId = 'openWithNotes';
      const serviceNames: any[] = [];
      booking.serviceCatalogs?.forEach((sc: any) =>
        sc?.serviceGroups?.forEach((sg: any) =>
          sg?.services?.forEach((s: any) => {
            serviceNames.push(s.name);
          })
        )
      );
      const title = serviceNames.length
        ? serviceNames.join(',')
        : this.allBookingTypes?.find((bt) => bt.id === booking.bookingTypeId)
            ?.name;
      return {
        id: booking.id,
        title: title,
        start: xCalendarFormat(start),
        end: xCalendarFormat(end),
        description: 'description here',
        calendarId: calendarId,
        people: [booking?.customerName ?? ''],
      };
    });
  }

  private getMinMaxOpeningTime(): string[] {
    let result = ['09:00', '19:00'];
    return result;
    try {
      const studio = this.activeStudio as any;
      let minOpen = 1e9;
      let maxClose = 0;
      const CLOSED_DATE = '00:00:00';
      WEEKDATES_LOWERCASE.forEach((weekdate) => {
        let openingTime = studio[`${weekdate}OpeningTime`];
        let closingTime = studio[`${weekdate}ClosingTime`];
        if (openingTime === CLOSED_DATE && closingTime === CLOSED_DATE) return;
        openingTime = parseInt(openingTime.slice(0, 2));
        closingTime = parseInt(closingTime.slice(0, 2));
        minOpen = Math.min(minOpen, openingTime);
        maxClose = Math.max(maxClose, closingTime);
      });
      result = [
        `${minOpen.toString().padStart(2, '0')}:00`,
        `${maxClose.toString().padStart(2, '0')}:00`,
      ];
    } catch (err) {
      console.error(
        'Error while trying to find minimum opening time and maximum closing time',
        err
      );
    }
    return result;
  }

  public onZoomIn() {
    this.ZOOM = this.ZOOM + this.ZOOM_SPEED;
    if (this.ZOOM > this.MAX_ZOOM) this.ZOOM = this.MAX_ZOOM;

    const updatedOptions = {
      ...this.calendarControl,
      gridHeight: this.calendarGridHeight,
    };

    this.calendarControl.setWeekOptions(updatedOptions);
  }

  public onZoomOut() {
    this.ZOOM = this.ZOOM - this.ZOOM_SPEED;
    if (this.ZOOM < this.MIN_ZOOM) this.ZOOM = this.MIN_ZOOM;

    const updatedOptions = {
      ...this.calendarControl,
      gridHeight: this.calendarGridHeight,
    };

    this.calendarControl.setWeekOptions(updatedOptions);
  }
}
