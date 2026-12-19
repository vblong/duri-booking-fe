import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  effect,
  EventEmitter,
  inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Constants, WEEKDATES_LOWERCASE } from '../../../../../../constants';
import { BookingType } from '../../../../../../models/booking-type.model';
import {
  Customer,
  CustomerTag,
  CustomerTagType,
} from '../../../../../../models/customer.model';
import { StudioEmployeeWorkingTime } from '../../../../../../models/studio-employee-working-time.model';
import { StudioEmployeeRole } from '../../../../../../models/studio-employee.model';
import { Studio } from '../../../../../../models/studio.model';
import { User } from '../../../../../../models/user.model';
import {
  WaitList,
  WaitListStatus,
} from '../../../../../../models/wait-list.model';
import { AuthService } from '../../../../../../services/auth.service';
import { BookingTypeStore } from '../../../../../../services/booking-type.store';
import { BookingService } from '../../../../../../services/booking.service';
import { CustomerTagStore } from '../../../../../../services/customer-tag.stores';
import { CustomerService } from '../../../../../../services/customer.service';
import { DeviceService } from '../../../../../../services/device.service';
import { getServiceColors } from '../../../../../../helper/service-color.helper';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioEmployeeWorkingTimeService } from '../../../../../../services/studio-employee-working-time.service';
import { StudioEmployeeStore } from '../../../../../../services/studio-employee.store';
import { StudioStore } from '../../../../../../services/studio.store';
import { WaitListService } from '../../../../../../services/wait-list.service';
import {
  DayViewComponent,
  Event,
  GroupEvents,
} from '../../../../../ui/calendar/day-view/day-view.component';
import { JoinWaitListComponent } from '../../../../client/client-booking/components/time-selection/join-wait-list/join-wait-list.component';
import { BookingAddComponent } from '../../booking-add/booking-add.component';
import { BookingEditComponent } from '../../booking-edit/booking-edit.component';
import { createCalendarColors, EVENT_COLOR } from '../calendar-booking-colors';
import { AvailableViews, CalendarView } from '../calendar-views';
import { WaitListViewComponent } from '../wait-list-view/wait-list-view.component';
import { CalendarSettingComponent } from './calendar-setting/calendar-setting.component';
import { AsyncPipe, CommonModule } from '@angular/common';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatBadgeModule } from '@angular/material/badge';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioRolePermissionService } from '../../../../../../services/studio-role-permission.service';

@Component({
  selector: 'app-booking-calendar-day',
  imports: [
    DayViewComponent,
    CalendarSettingComponent,
    AsyncPipe,
    MatMenuModule,
    MatIconModule,
    TranslocoPipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatDatepickerModule,
    MatBadgeModule,
    MatExpansionModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './booking-calendar-day.component.html',
  styleUrl: './booking-calendar-day.component.scss',
})
export class BookingCalendarDayComponent implements OnInit, AfterViewInit {
  StudioPermission = StudioPermission;
  StudioEmployeeRole = StudioEmployeeRole;
  views = AvailableViews;
  private readonly deviceService = inject(DeviceService);
  private readonly customerTagStore = inject(CustomerTagStore);
  private readonly customerService = inject(CustomerService);
  private readonly studioStore = inject(StudioStore);
  private readonly matDialog = inject(MatDialog);
  private readonly bookingService = inject(BookingService);
  private readonly authService = inject(AuthService);
  private readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly studioEmployeeWorkingTimeService = inject(
    StudioEmployeeWorkingTimeService,
  );
  private readonly notification = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly bookingTypeStore = inject(BookingTypeStore);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly waitListService = inject(WaitListService);
  protected readonly transloco = inject(TranslocoService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  @ViewChild(DayViewComponent)
  dayView!: DayViewComponent;

  @Output() viewChanged: EventEmitter<CalendarView> = new EventEmitter();
  calendarStartHours: number = Constants.DEFAULT_OPENING_HOUR;
  calendarEndHours: number = Constants.DEFAULT_CLOSING_HOUR;
  bookings: { [key: string]: any[] } = {};
  calendarColors: { [key: string]: EVENT_COLOR } = {};
  calendarGroupEvents: GroupEvents[] = [];
  selectedDate: Date = new Date();
  selectedView: CalendarView = CalendarView.DAY;
  selectedEmployeeIds: string[] = [];
  loggedInUserId!: string;
  employees: User[] = [];
  selectableEmployees: User[] = [];
  bookingTypes: BookingType[] = [];
  employeeShiftsCache: { [key: string]: StudioEmployeeWorkingTime[] } = {};
  private hiddenEmployeeIds = new Set<string>();
  private workingTimesRequestId = 0;
  initialized: boolean = false;
  translationsLoaded: boolean = false;
  waitList: WaitList[] = [];
  settingOpen = false;
  allTags: CustomerTag[] = [];
  customers: Customer[] = [];
  customersOwnColor: {
    [key: number]: { numBooking: number; ownColor: string };
  } = {};

  mobile$ = this.deviceService.isMobile$;

  get studio(): Studio | null | undefined {
    return this.studioStore.getActive();
  }

  get START_HOUR() {
    if (!this.studio) return Constants.DEFAULT_OPENING_HOUR;
    const weekdate = this.selectedDate.toLocaleDateString('en-US', {
      weekday: 'long',
    });
    let openingTimeStr = this.getBusinessHourString(weekdate, true);
    const parts = openingTimeStr.split(':');
    if (parts.length !== 3) return Constants.DEFAULT_OPENING_HOUR;
    let earliestEventHour = this.getEarliestEventStartHour();
    return Math.min(Math.max(earliestEventHour, 0), Number.parseInt(parts[0]));
  }

  get END_HOUR() {
    if (!this.studio) return Constants.DEFAULT_CLOSING_HOUR;
    const weekdate = this.selectedDate.toLocaleDateString('en-US', {
      weekday: 'long',
    });
    let closingTimeStr = this.getBusinessHourString(weekdate, false);
    const parts = closingTimeStr.split(':');
    if (parts.length !== 3) return Constants.DEFAULT_CLOSING_HOUR;
    const latestEventHour = this.getLatestEventEndHour();
    return Math.max(Math.min(latestEventHour, 23), Number.parseInt(parts[0]));
  }

  constructor() {
    effect(() => {
      const employees = this.studioEmployeeStore.employees();
      const studio = this.studio;
      if (employees.length) {
        this.employees = employees;
        this.selectableEmployees = employees;
        for (const e of this.employees) {
          this.bookings[e.id] = [];
        }
        if (studio) {
          this.loadEmployeesWithWorkingTime(employees, studio.id);
        }
      }

      const eId = this.route.snapshot.queryParams?.['eId'];
      // Skip pruning until employees are loaded, otherwise every id is
      // considered invalid and the eId param gets overwritten.
      if (eId && this.employees.length) {
        const ids = eId.split(',');
        const markRemove = new Set();
        for (const id of ids) {
          if (!this.employees.some((e) => e.id === id)) {
            markRemove.add(id);
          }
        }
        this.selectedEmployeeIds = this.selectedEmployeeIds.filter(
          (e) => !markRemove.has(e),
        );
        if (markRemove.size) this.loadBookings();
      }

      this.loadWaitList();
    });

    effect(() => {
      const allBookingTypes = this.bookingTypeStore.items();
      this.bookingTypes = allBookingTypes;
      this.calendarColors = createCalendarColors(this.bookingTypes);
      this.loadBookings();
    });

    effect(() => {
      const tags = this.customerTagStore.items();
      this.allTags = tags ?? [];
    });
  }

  public ngOnInit(): void {
    this.transloco.selectTranslation().subscribe(() => {
      this.translationsLoaded = true;
    });
  }

  public ngAfterViewInit(): void {
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((u) => {
        if (!u) return;
        this.loggedInUserId = u.id;
        let selectionChanged = false;
        const addEmployeeIfVisible = (id: string) => {
          if (
            !id ||
            this.hiddenEmployeeIds.has(id) ||
            this.selectedEmployeeIds.includes(id)
          ) {
            return;
          }
          this.selectedEmployeeIds.push(id);
          selectionChanged = true;
        };

        addEmployeeIfVisible(u.id);
        const eId = this.route.snapshot.queryParams?.['eId'];
        if (eId) {
          for (const id of eId.split(',')) {
            addEmployeeIfVisible(id);
          }
        }
        if (selectionChanged) {
          this.loadBookings();
        }
      });
  }

  // call load bookings to rerender
  private async loadBookings() {
    if (!Object.keys(this.calendarColors).length) return;

    if (!this.selectedDate) {
      this.notification.showError("Can't extract date");
      return;
    }

    if (!this.selectedEmployeeIds.length) return;

    let nextdate = new Date(this.selectedDate);
    nextdate.setDate(nextdate.getDate() + 1);

    const studio = this.studio;
    if (!studio) {
      this.notification.showError("Can't extract studio");
      return;
    }

    await Promise.all(
      this.selectedEmployeeIds.map(async (eId: string) => {
        this.bookings[eId] = await this.bookingService.getBookingByDateStr(
          this.dateToString(this.selectedDate),
          this.dateToString(this.selectedDate),
          eId,
          studio.id,
        );
        return true;
      }),
    );
    this.generateCustomerColors();

    await this.loadCustomers();
    this.createGroupEvents();
    await this.updateTeamMemberToRoute();
  }

  public onDateChange() {
    this.loadWaitList();
    this.loadBookings();
  }

  public onEmployeeSelected() {
    this.loadBookings();
  }

  public onViewChange() {
    this.viewChanged.emit(this.selectedView);
  }

  private dateToString(date: Date) {
    const d = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private generateCustomerColors() {
    this.customersOwnColor = {};
    for (const k of Object.keys(this.bookings)) {
      for (const b of this.bookings[k]) {
        if (b.customerId in this.customersOwnColor) {
          this.customersOwnColor[b.customerId].numBooking += 1;
          this.customersOwnColor[b.customerId].ownColor = this.generateColor(
            b.customerId,
          );
        } else {
          this.customersOwnColor[b.customerId] = {
            numBooking: 1,
            ownColor: '',
          };
        }
      }
    }
  }

  private getHue(customerId: number): number {
    return (customerId * 137.508) % 360; // golden angle approximation
  }

  private hslToHex(h: number, s: number, l: number): string {
    s /= 100;
    l /= 100;

    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);

    const f = (n: number) =>
      Math.round(
        255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))),
      );

    const r = f(0);
    const g = f(8);
    const b = f(4);

    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  private generateColor(customerId: number): string {
    const hue = this.getHue(customerId);
    return this.hslToHex(hue, 60, 50);
  }

  private async loadCustomers() {
    if (!this.studio) return;
    let bookingIds = new Set<string>();
    for (const k of Object.keys(this.bookings)) {
      for (const b of this.bookings[k]) bookingIds.add(b?.id);
    }
    this.customers = await this.customerService.getByBookingIds(
      this.studio.id,
      Array.from(bookingIds),
    );
    return true;
  }
  private async createGroupEvents() {
    const groupEvents = [];
    for (const eId of this.selectedEmployeeIds) {
      const employee = this.employees.find((e) => e.id === eId);
      if (!employee) continue;
      const events: Event[] = [];
      for (const b of this.bookings[eId]) {
        const coverted = this.convertBookingToEvent(b);
        if (!coverted) {
          this.notification.showWarnResponse('Error while mapping booking(s)');
          continue;
        }
        events.push(coverted);
      }

      let header = employee?.relationShip?.alias?.length
        ? employee?.relationShip?.alias
        : null;
      const groupEvent: GroupEvents = {
        header: header ?? employee.name,
        groupId: eId,
        events: events,
      };

      groupEvents.push(groupEvent);
    }
    this.calendarGroupEvents = [...groupEvents];
    this.createCalendarStartEndHours();

    for (const eId of this.selectedEmployeeIds) {
      const employee = this.employees.find((e) => e.id === eId);
      if (!employee) continue;
      const outOfShiftEvents = await this.createOutOfShiftEvents(employee);
      this.calendarGroupEvents = this.calendarGroupEvents.map(
        (ge: GroupEvents) => ({
          ...ge,
          events:
            ge.groupId === employee.id
              ? [...ge.events, ...outOfShiftEvents]
              : ge.events,
        }),
      );
    }
    this.cdr.detectChanges();
    this.dayView?.setGroupEvent(this.calendarGroupEvents);
  }

  private async loadEmployeesWithWorkingTime(
    employees: User[],
    studioId: string,
  ) {
    const requestId = ++this.workingTimesRequestId;
    const hasWorkingTimeById = await Promise.all(
      employees.map(async (employee) => {
        const shifts = await this.getEmployeeWorkingTimes(employee, studioId);
        // Treat unknown shift visibility as visible instead of hiding everyone.
        return { id: employee.id, hasWorkingTime: !shifts || shifts.length > 0 };
      }),
    );
    if (requestId !== this.workingTimesRequestId) return;

    this.hiddenEmployeeIds = new Set(
      hasWorkingTimeById
        .filter((employee) => !employee.hasWorkingTime)
        .map((employee) => employee.id),
    );
    this.selectableEmployees = employees.filter(
      (employee) => !this.hiddenEmployeeIds.has(employee.id),
    );

    if (this.hiddenEmployeeIds.size) {
      const previousLength = this.selectedEmployeeIds.length;
      this.selectedEmployeeIds = this.selectedEmployeeIds.filter(
        (id) => !this.hiddenEmployeeIds.has(id),
      );
      if (this.selectedEmployeeIds.length !== previousLength) {
        if (this.selectedEmployeeIds.length) {
          this.loadBookings();
        } else {
          this.createGroupEvents();
          this.updateTeamMemberToRoute();
        }
      }
    }
    this.cdr.markForCheck();
  }

  private async getEmployeeWorkingTimes(
    employee: User,
    studioId: string = this.studio?.id ?? '',
  ): Promise<StudioEmployeeWorkingTime[] | null> {
    const cached = this.employeeShiftsCache[employee.id];
    if (cached) return cached;
    if (!studioId || !employee.relationShip) return null;

    try {
      const canViewShift =
        await this.studioRolePermissionService.hasPermission(
          StudioPermission.EMPLOYEE_SHIFT_READ,
          employee.relationShip,
        );
      if (!canViewShift) return null;

      const shifts =
        await this.studioEmployeeWorkingTimeService.loadByRelationshipId(
          studioId,
          employee.relationShip.id,
        );
      this.employeeShiftsCache[employee.id] = [...shifts];
      return this.employeeShiftsCache[employee.id];
    } catch {
      // Keep the employee selectable when working times cannot be loaded.
      return null;
    }
  }

  private async createOutOfShiftEvents(employee: User): Promise<Event[]> {
    if (!this.studio) return [];
    if (!employee.relationShip) return [];

    const shifts = (await this.getEmployeeWorkingTimes(employee)) ?? [];
    const weekdate = WEEKDATES_LOWERCASE[this.selectedDate.getDay()];
    const todayShifts = shifts.filter((e) => e.dayOfWeek === weekdate);
    const timeStrToMinutes = (input: string) => {
      const [h, m, _] = input.split(':');
      return (Number.parseInt(h) + 1) * 60 + Number.parseInt(m);
    };
    const color = 'rgba(0,0,0,0.1)';
    let events: Event[] = [];
    for (let shift of todayShifts) {
      events.push(
        {
          name: '',
          id: shift.id,
          start: this.calendarStartHours * 60,
          end: timeStrToMinutes(shift.startTime),
          borderColor: color,
          backgroundColor: color,
          fontColor: color,
          zIndex: 0,
          clickable: false,
        },
        {
          name: '',
          id: shift.id,
          start: timeStrToMinutes(shift.endTime),
          end: (this.calendarEndHours + 2) * 60,
          borderColor: color,
          backgroundColor: color,
          fontColor: color,
          zIndex: 0,
          clickable: false,
        },
      );
    }
    if (events.length === 0) {
      events.push({
        name: '',
        id: employee.id,
        start: this.calendarStartHours * 60,
        end: (this.calendarEndHours + 2) * 60,
        borderColor: color,
        backgroundColor: color,
        fontColor: color,
        zIndex: 0,
        clickable: false,
      });
    }
    return events;
  }

  private createCalendarStartEndHours() {
    const open = this.START_HOUR;
    const close = this.END_HOUR;
    let sStart = open;
    let sEnd = close;
    if (Math.abs(sEnd - sStart) < Constants.MIN_WORKING_DAY_HOURS) {
      sStart = Constants.DEFAULT_OPENING_HOUR;
      sEnd = Constants.DEFAULT_CLOSING_HOUR;
    }

    if (this.calendarStartHours === 0 && this.calendarEndHours === 0) {
      sStart = Constants.DEFAULT_OPENING_HOUR;
      sEnd = Constants.DEFAULT_CLOSING_HOUR;
    }
    this.calendarStartHours = sStart;
    this.calendarEndHours = sEnd;
    this.initialized = true;
  }

  private convertBookingToEvent(booking: any): Event | null {
    const timeStrToMinutes = (input: string) => {
      const parts = input.split(' ');
      if (parts.length !== 2) return 0;
      const time = parts[1];
      const [h, m, _] = time.split(':');
      return (Number.parseInt(h) + 1) * 60 + Number.parseInt(m);
    };
    const timeStrShorter = (input: string) => {
      const parts = input.split(' ');
      if (parts.length !== 2) return 0;
      const time = parts[1];
      const [h, m, _] = time.split(':');
      return `${h.toString().padStart(2, '0')}:${m
        .toString()
        .padStart(2, '0')}`;
    };
    const getParts = (input: string) => {
      const parts = input.split(' ');
      const timeParts = parts[1].split(':');
      const dateParts = parts[0].split('-');
      return {
        date: Number.parseInt(dateParts[2] ?? 1),
        month: Number.parseInt(dateParts[1] ?? 1),
        year: Number.parseInt(dateParts[0] ?? 1000),
        hours: Number.parseInt(timeParts[0] ?? 1),
        minutes: Number.parseInt(timeParts[1] ?? 0),
        seconds: Number.parseInt(timeParts[2] ?? 0),
      };
    };
    const stringifyParts = (input: {
      date: number;
      month: number;
      year: number;
      hours: number;
      minutes: number;
      seconds: number;
    }) => {
      const pad = (value: number, pos: number = 2) =>
        value.toString().padStart(pos, '0');
      return `${pad(input.year, 4)}-${pad(input.month)}-${pad(
        input.date,
      )} ${pad(input.hours)}:${pad(input.minutes)}:${pad(input.seconds)}`;
    };
    const dateDiff = (a: Date, b: Date) => {
      const diffMs = b.getTime() - a.getTime();

      return {
        milliseconds: diffMs,
        seconds: diffMs / 1000,
        minutes: diffMs / (1000 * 60),
        hours: diffMs / (1000 * 60 * 60),
        days: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
      };
    };
    const bookingType = this.bookingTypes.find(
      (e) => e.id === booking?.bookingTypeId,
    );
    const calendarId = (bookingType?.name ?? '').replaceAll(/[^a-zA-Z]/g, '');
    const borderColor = this.getBookingEventBorderColor(booking, calendarId);
    const backgroundColor =
      this.calendarColors[calendarId].lightColors.container;
    const fontColor = this.calendarColors[calendarId].lightColors.onContainer;
    const serviceNames = [];

    for (const sc of booking?.serviceCatalogs ?? []) {
      for (const sg of sc?.serviceGroups ?? []) {
        for (const s of sg?.services ?? []) {
          serviceNames.push(s?.name);
        }
      }
    }

    // Adjust startTime and endTime if booking span multiple days & timeStr
    let inputStartStr = booking?.bookingTime;
    let inputEndStr = booking?.bookingEndTime;
    const startParts = getParts(inputStartStr);
    const endParts = getParts(inputEndStr);
    if (startParts.date !== endParts.date) {
      if (startParts.date !== this.selectedDate.getUTCDate()) {
        inputStartStr = stringifyParts({
          ...startParts,
          hours: this.calendarStartHours,
        });
      }
      if (endParts.date !== this.selectedDate.getUTCDate()) {
        inputEndStr = stringifyParts({
          ...endParts,
          hours: this.calendarEndHours,
        });
      }
    }

    // Adjust timeStr
    let timeStr = `${timeStrShorter(booking?.bookingTime)}-${timeStrShorter(
      booking?.bookingEndTime,
    )}`;
    if (startParts.date !== endParts.date) {
      const dayOne = new Date(
        startParts.year,
        startParts.month - 1,
        startParts.date,
        startParts.hours,
        startParts.minutes,
        startParts.seconds,
      );
      const dayTwo = new Date(
        endParts.year,
        endParts.month - 1,
        endParts.date,
        endParts.hours,
        endParts.minutes,
        endParts.seconds,
      );
      timeStr = `${dateDiff(dayOne, dayTwo).days} days`;
    }
    let name = serviceNames.join(', ');
    if (!serviceNames.length)
      name =
        this.bookingTypes.find((e) => e.id === booking?.bookingTypeId)?.name ??
        '';
    if (booking?.dynamic_employee) name = '👥' + name;
    if (booking?.customerNotes) name = '📝' + name;

    return {
      id: booking?.id,
      people: booking.customerName,
      start: timeStrToMinutes(inputStartStr),
      end: timeStrToMinutes(inputEndStr),
      timeStr: timeStr,
      borderColor: borderColor,
      backgroundColor: backgroundColor,
      fontColor: fontColor,
      zIndex: 0,
      name: name,
      clickable: true,
      tags: this.createEventTags(booking),
      serviceColors: getServiceColors(booking),
    };
  }

  private getBookingEventBorderColor(booking: any, calendarId: string) {
    if (
      booking?.customerId &&
      this.customersOwnColor[booking?.customerId].ownColor?.length
    )
      return this.customersOwnColor[booking?.customerId].ownColor;
    return this.calendarColors[calendarId].lightColors.main;
  }

  private createEventTags(booking: any): string[] {
    const results: string[] = [];
    const cus = this.customers.find((c) => c.id === booking?.customerId);
    if (!cus) return results;
    const tagIds = cus.tags?.map((t) => t.tagId);
    const tags = this.allTags.filter((t) => tagIds?.includes(t.id));
    for (const t of tags) {
      if (t.type === CustomerTagType.SYSTEM) {
        results.push(
          this.transloco.translate(
            `Administration.Customer.Tags.${t.name}.Label`,
          ),
        );
      } else {
        results.push(t.name);
      }
    }
    return results;
  }

  onDayShifted(shift: number) {
    this.selectedDate.setDate(this.selectedDate.getDate() + shift);
    this.onDateChange();
  }

  onDayResetted() {
    this.selectedDate = new Date();
    this.onDateChange();
  }

  public onEventClicked(bookingId: string) {
    const dialog = this.matDialog.open(BookingEditComponent, {
      data: {
        bookingId: bookingId,
        editMode: true,
        customers: this.customers,
      },
      width: '80%',
      height: '80%',
    });
    dialog.componentInstance.dirty$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((dirty: boolean) => {
        if (dirty) this.loadBookings();
      });
  }

  public async onTimeClicked(event: {
    groupId: string;
    time: number;
    timeLabel: string;
  }) {
    const canCreateCustomerBindingBooking =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.BOOKING_CREATE,
      );
    const canCreateNonCustomerBindingBooking =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.BOOKING_CREATE_OTHER,
      );
    if (!canCreateCustomerBindingBooking && !canCreateNonCustomerBindingBooking)
      return;

    const date = new Date(this.selectedDate);
    date.setHours(event.time / 60 - 1);
    date.setMinutes(event.time % 60);
    const dialog = this.matDialog.open(BookingAddComponent, {
      width: '80vw',
      height: 'auto',
      data: {
        date: date,
        employeeId: event.groupId,
      },
    });
    dialog.afterClosed().subscribe((result) => {
      if (result) this.loadBookings();
    });
  }

  private async updateTeamMemberToRoute() {
    // Remove employeeId of other members if permission is changed
    const canViewOtherMembersBooking =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.BOOKING_READ_OTHER,
      );
    if (!canViewOtherMembersBooking) {
      this.selectedEmployeeIds = this.selectedEmployeeIds.filter(
        (id) => id === this.loggedInUserId,
      );
    }

    return this.router.navigate([], {
      queryParams: { eId: this.selectedEmployeeIds.join(',') },
      queryParamsHandling: 'merge',
    });
  }

  private getBusinessHourString(weekdate: string, opening: boolean) {
    if (!this.studio) return '';
    const day = weekdate.toLowerCase();
    const property = `${day}${opening ? 'OpeningTime' : 'ClosingTime'
      }` as keyof typeof this.studio;
    return (this.studio as any)[property] ?? '';
  }

  private getEarliestEventStartHour() {
    let value = 10e9;
    for (let e of this.calendarGroupEvents) {
      const minPerEmployee = e.events
        .map((f) => f.start)
        .reduce((a, c) => Math.min(c, a), 10e9);
      value = Math.min(value, minPerEmployee);
    }
    return Math.round(value / 60) - 1;
  }

  private getLatestEventEndHour() {
    let value = 0;
    for (let e of this.calendarGroupEvents) {
      const maxPerEmployee = e.events
        .map((f) => f.end)
        .reduce((a, c) => Math.max(c, a), 0);
      value = Math.max(value, maxPerEmployee);
    }
    return Math.round(value / 60) - 1;
  }

  private async loadWaitList() {
    if (!this.studio) return;
    const canReadWaitList =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.BOOKING_WAITLIST_READ,
      );
    if (!canReadWaitList) return;

    const dateFrom = new Date(this.selectedDate);
    dateFrom.setHours(12, 0, 0, 0);
    const dateTo = new Date(this.selectedDate);
    dateTo.setHours(12, 0, 0, 0);
    this.waitList = await this.waitListService.getByStudio(this.studio?.id, {
      studioId: this.studio?.id,
      dateFrom,
      dateTo,
      includeFlexible: true,
      statuses: [
        WaitListStatus.BOOKED,
        WaitListStatus.CONTACTED,
        WaitListStatus.WAITING,
      ],
    });
  }

  public onViewWaitList() {
    const d = this.matDialog.open(WaitListViewComponent, {
      width: '80vw',
      data: {
        waitList: this.waitList,
        date: this.selectedDate,
      },
    });
    d.afterClosed().subscribe(() => this.loadWaitList());
  }

  public onAddToWaitList() {
    const d = this.matDialog.open(JoinWaitListComponent, {
      width: '80vw',
      data: {
        admin: true,
      },
    });
    d.afterClosed().subscribe(() => this.loadWaitList());
  }

  protected onCalendarSettingChanged() {
    this.loadBookings();
  }

  protected onEmployeeSelectionChanged(eId: string) {
    if (this.selectedEmployeeIds.includes(eId))
      this.selectedEmployeeIds = this.selectedEmployeeIds.filter(
        (e) => e !== eId,
      );
    else this.selectedEmployeeIds.push(eId);

    this.onEmployeeSelected();
  }
}
