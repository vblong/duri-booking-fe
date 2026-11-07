import {
  AfterViewInit,
  Component,
  DestroyRef,
  effect,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CalendarComponent } from '@schedule-x/angular';
import { createCalendar, createViewWeek } from '@schedule-x/calendar';
import { createCalendarControlsPlugin } from '@schedule-x/calendar-controls';
import { createEventsServicePlugin } from '@schedule-x/events-service';

import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Subject, takeUntil } from 'rxjs';
import 'temporal-polyfill/global';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { CustomerTag } from '../../../../../models/customer.model';
import { StudioEmployeeRole } from '../../../../../models/studio-employee.model';
import { Studio } from '../../../../../models/studio.model';
import { User } from '../../../../../models/user.model';
import { AuthService } from '../../../../../services/auth.service';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { CustomerTagService } from '../../../../../services/customer-tag.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { StudioStore } from '../../../../../services/studio.store';
import { BookingCalendarDayComponent } from './booking-calendar-day/booking-calendar-day.component';
import { createCalendarColors, EVENT_COLOR } from './calendar-booking-colors';
import { AvailableViews, CalendarView } from './calendar-views';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';

export interface ScheduleXEvent {
  id: any;
  title: any;
  start: any;
  end: any;
  description?: string;
  location?: string;
  people?: string[];
  calendarId?: string;
}

@Component({
  selector: 'app-booking-calendar',
  imports: [
    CalendarComponent,
    BookingCalendarDayComponent,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    TranslocoPipe,
    HasPermissionDirective,
  ],
  templateUrl: './booking-calendar.component.html',
  styleUrl: './booking-calendar.component.scss',
})
export class BookingCalendarComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  StudioPermission = StudioPermission;
  StudioEmployeeRole = StudioEmployeeRole;
  CalendarView = CalendarView;
  views = AvailableViews;
  SYMBOL = SYMBOL;

  private readonly customerTagService = inject(CustomerTagService);
  private readonly studioStore = inject(StudioStore);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly bookingService = inject(BookingService);
  private readonly notification = inject(NotificationService);
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  selectedView: CalendarView = CalendarView.DAY;
  translationsLoaded: boolean = false;
  employeeId: string = '';
  loggedInUserId!: string;
  calendarApp: any;
  calendarColors: { [key: string]: EVENT_COLOR } = {};
  allBookingTypes: BookingType[] = [];
  activeStudio!: Studio;
  eventIds: Set<string> = new Set();
  employees: User[] = [];
  currentRole!: StudioEmployeeRole;
  customerTags: CustomerTag[] = [];

  @Input() bookings: any[] = [];
  @Output() dateSelected: EventEmitter<Date> = new EventEmitter();
  @Output() bookingIdSelected: EventEmitter<string> = new EventEmitter();
  @Output() employeeIdSelected: EventEmitter<string> = new EventEmitter();

  get currentWeek(): { start: string; end: string } {
    return this.calendarApp?.calendarControls?.getRange();
  }

  $destroyed = new Subject<void>();

  constructor() {
    effect(() => {
      const employees = this.studioEmployeeStore.employees();
      if (employees.length) {
        this.employees = employees;
        if (
          this.employeeId &&
          !this.employees.some((e) => e.id === this.employeeId)
        ) {
          this.employeeId = '';
        }
      }

      this.currentRole = this.studioEmployeeStore.currentRole();
    });
  }

  public ngOnInit(): void {
    this.employeeId = this.route?.snapshot?.queryParams?.['employeeId'] ?? '';
    this.selectedView =
      this.route?.snapshot?.queryParams?.['view'] ?? CalendarView.DAY;

    this.transloco
      .selectTranslation()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.translationsLoaded = true));
  }

  public ngAfterViewInit(): void {
    this.authService.user$
      .pipe(takeUntil(this.$destroyed))
      .subscribe(async (u) => {
        this.loggedInUserId = u?.id ?? '';
        const canViewOtherMembersBooking =
          await this.studioRolePermissionService.hasPermission(
            StudioPermission.BOOKING_READ_OTHER,
          );
        if (!canViewOtherMembersBooking && this.employeeId !== this.loggedInUserId){
          this.employeeId = this.loggedInUserId;
          await this.updateTeamMemberToRoute();
        }

        if (this.employeeId === '' || this.employeeId === undefined) {
          this.employeeId = u?.id ?? '';
          if (!this.employeeId.length && this.employees.length)
            this.employeeId = this.employees[0].id;
          await this.updateTeamMemberToRoute();
        }

        if (this.employeeId) {
          await this.init();
          this.employeeIdSelected.emit(this.employeeId);
        } else {
          this.notification.show('Select a team member to view');
        }

        await this.updateViewToRoute();
      });
  }

  public ngOnDestroy(): void {
    this.$destroyed.next();
    this.$destroyed.complete();
  }

  public reloadBookings() {
    this.loadBookings();
  }

  private async init(): Promise<void> {
    await this.loadStudio();
    await this.loadStoreTags();
    await this.loadBookingTypes();
    this.calendarColors = createCalendarColors(this.allBookingTypes);
    this.createCalendar();
    await this.loadBookings();
  }

  private changeDate(input: any) {
    if (input) {
      const parts = input.toString().split('-');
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
      return true;
    }
    return false;
  }

  private async loadBookingTypes() {
    if (!this.activeStudio) return false;
    this.allBookingTypes = await this.bookingTypeService.getByStudioId(
      this.activeStudio.id,
    );
    return true;
  }

  private async loadStoreTags() {
    const viewTagPermission = await this.studioRolePermissionService.hasPermission(
      StudioPermission.CUSTOMER_TAG_READ,
    );
    if (!viewTagPermission) return;
    this.customerTags = await this.customerTagService.getFromByStudio(
      this.activeStudio.id,
    );
  }

  private async loadBookings() {
    if (!this.currentWeek) {
      this.notification.showWarnResponse('Cant find current week');
      return;
    }
    if (!this.employeeId?.length) {
      this.notification.showWarnResponse('Cannot find employee');
      return;
    }

    this.bookings = await this.bookingService.getBookingByDateStr(
      this.currentWeek.start.toString().split('T')[0],
      this.currentWeek.end.toString().split('T')[0],
      this.employeeId,
      this.activeStudio.id,
    );

    const events = this.calendarBookingEvents();
    this.addEvents(events);
  }

  private removeAllEvents() {
    for (const id of this.eventIds) this.calendarApp.eventsService.remove(id);
    this.eventIds.clear();
  }

  public removeEvents(eventId: string) {
    this.calendarApp.eventsService.remove(eventId);
  }

  private addEvents(events: ScheduleXEvent[]) {
    for (const e of events) {
      if (this.eventIds.has(e.id)) {
        this.calendarApp.eventsService.update(e);
      } else {
        this.calendarApp.eventsService.add(e);
        this.eventIds.add(e.id);
      }
    }
  }

  private createCalendar() {
    const minMaxBusinessHours = this.getMinMaxOpeningTime();
    const thisComponent = this;
    this.calendarApp = createCalendar({
      calendars: this.calendarColors,
      dayBoundaries: {
        start: minMaxBusinessHours[0],
        end: minMaxBusinessHours[1],
      },
      weekOptions: {
        gridHeight: window.innerHeight - 250,
      },
      events: [],
      views: [createViewWeek()],
      callbacks: {
        onEventClick(event, e) {
          const id: string = event.id as string;
          if (id.length) thisComponent.bookingIdSelected.emit(id);
        },
        onClickDateTime(dateTime, e) {
          const asDate = new Date(dateTime.epochMilliseconds);
          thisComponent.dateSelected.emit(asDate);
        },
        onSelectedDateUpdate(date) {
          thisComponent.changeDate(date);
        },
        onRangeUpdate() {
          void thisComponent.loadBookings();
        },
      },
      plugins: [createEventsServicePlugin(), createCalendarControlsPlugin()],
    });
  }

  private calendarBookingEvents(): ScheduleXEvent[] {
    const xCalendarFormat = (datetime: string) => {
      const [date, time] = datetime.split(' ');
      const isoString = `${date}T${time}.000Z[UTC]`;
      const plainDateTime = Temporal.ZonedDateTime.from(isoString);

      return plainDateTime;
    };

    return this.bookings.map((booking) => {
      const start = booking.bookingTime;
      let end = booking.bookingEndTime;

      if (!end) {
        const duration = booking.bookingDurationInMinutes ?? 0;
        const endDate = new Date(start);
        endDate.setMinutes(endDate.getMinutes() + duration);
        end = formatDate(endDate, 'yyyy-MM-dd HH:mm');
      }
      const bookingType = this.allBookingTypes.find(
        (e) => e.id === booking?.bookingTypeId,
      );
      const calendarId = (bookingType?.name ?? '').replaceAll(/[^a-zA-Z]/g, '');
      const serviceNames: any[] = [];
      for (const sc of booking.serviceCatalogs) {
        for (const sg of sc?.serviceGroups ?? []) {
          for (const s of sg?.services ?? []) {
            serviceNames.push(s.name);
          }
        }
      }
      let title = serviceNames.length
        ? serviceNames.join(',')
        : this.allBookingTypes?.find((bt) => bt.id === booking.bookingTypeId)
            ?.name;
      if (booking?.customerNotes) title = '📝' + title;
      return {
        id: booking.id,
        title: title,
        start: xCalendarFormat(start),
        end: xCalendarFormat(end),
        description: 'description here',
        calendarId: calendarId, // calendarId is used to determine the color of the event on the calendar
        people: [booking?.customerName ?? ''],
      };
    });
  }

  private getMinMaxOpeningTime(): string[] {
    let result = ['09:00', '21:00'];
    return result;
  }

  public onTeamMemberChange() {
    this.removeAllEvents();
    this.reloadBookings();
    this.employeeIdSelected.emit(this.employeeId);
    void this.updateTeamMemberToRoute();
  }

  private async updateTeamMemberToRoute() {
    // Remove employeeId of other members if permission is changed
    const canViewOtherMembersBooking =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.BOOKING_READ_OTHER,
      );
    if (!canViewOtherMembersBooking) this.employeeId = this.loggedInUserId;

    return this.router.navigate([], {
      queryParams: { employeeId: this.employeeId },
      queryParamsHandling: 'merge',
    });
  }

  private async updateViewToRoute() {
    if (this.route.snapshot.queryParams?.['view'] !== this.selectedView) {
      return this.router.navigate([], {
        queryParams: { view: this.selectedView },
        queryParamsHandling: 'merge',
      });
    }
    return false;
  }

  public onViewChange(view: CalendarView) {
    this.selectedView = view;
    void this.updateViewToRoute();
  }
}
