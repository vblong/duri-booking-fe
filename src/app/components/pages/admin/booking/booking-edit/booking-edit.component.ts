import { ClipboardModule } from '@angular/cdk/clipboard';
import { Component, DestroyRef, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { provideNativeDateAdapter } from '@angular/material/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { firstValueFrom, Subject } from 'rxjs';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { Customer, CustomerTag } from '../../../../../models/customer.model';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { ClientBookingService } from '../../../../../services/client-booking.service';
import { CustomerTagStore } from '../../../../../services/customer-tag.stores';
import { NotificationService } from '../../../../../services/notification.service';
import { UserRelationship } from '../../../../../services/studio-employee.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { CustomersCreateEditComponent } from '../../customers/customers-create-edit/customers-create-edit.component';
import { BookingCancelConfirmationComponent } from './booking-cancel-confirmation/booking-cancel-confirmation.component';
import { BookingEditEmployeeComponent } from './booking-edit-employee/booking-edit-employee.component';
import { BookingEditTimeComponent } from './booking-edit-time/booking-edit-time.component';
import { EditNoteComponent } from './edit-note/edit-note.component';
import { MatIconModule } from '@angular/material/icon';
import { MatHint } from '@angular/material/form-field';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { Studio } from '../../../../../models/studio.model';
import { StudioStore } from '../../../../../services/studio.store';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-booking-edit',
  imports: [
    TimeFormatPipePipe,
    ClipboardModule,
    EditNoteComponent,
    BookingEditTimeComponent,
    BookingEditEmployeeComponent,
    MatIconModule,
    MatDialogModule,
    MatHint,
    TranslocoPipe,
    MatChipsModule,
    MatButtonModule,
    HasPermissionDirective
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './booking-edit.component.html',
  styleUrl: './booking-edit.component.scss',
})
export class BookingEditComponent {
  StudioPermission = StudioPermission;
  SYMBOL = SYMBOL;
  protected readonly studioEmployeeStore = inject(StudioEmployeeStore);
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly bookingService = inject(BookingService);
  private readonly clientBookingService = inject(ClientBookingService);
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly notification = inject(NotificationService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialog = inject(MatDialog);
  private readonly customerTagStore = inject(CustomerTagStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly studioStore = inject(StudioStore);

  studio!: Studio;
  booking: any;
  bookingType!: BookingType;
  employees!: UserRelationship[];
  editMode = false;
  editTime = false;
  editEmployee = false;
  customers: Customer[] = [];
  customer!: Customer;
  allTags: CustomerTag[] = [];
  customerTags: CustomerTag[] = [];

  dirty$ = new Subject<boolean>();

  get isNormalBooking() {
    return !this.bookingType?.internal;
  }
  get isCancelled() {
    return this.booking?.status === 'cancel';
  }
  get bookingDurationText() {
    if (!this.booking) return '';
    const start = new Date(this.booking.bookingTime);
    const startStr = formatDate(start, 'dd.MM.yyyy, HH:mm');
    const end = new Date(this.booking.bookingEndTime);
    const endStr = formatDate(
      end,
      `${start.getUTCDate() == end.getUTCDate() ? '' : 'dd.MM.yyyy'} HH:mm`,
    );

    return `${startStr} to ${endStr}`;
  }

  get bookedAt() {
    if (!this.booking?.createdAt) return '';
    return `${formatDate(
      new Date(this.booking.createdAt),
      'dd.MM.yyyy, HH:mm',
    )}`;
  }

  get bookedBy() {
    if (!this.booking?.createdBy) return '';
    const em = this.employees.find((e) => e.id === this.booking?.createdBy);
    if (!em) return '';
    return em.name;
  }

  get employeeName() {
    if (this?.booking?.employee?.relationship?.alias?.length)
      return this?.booking?.employee?.relationship?.alias;
    return this?.booking?.employee?.name ?? '';
  }

  constructor() {
    effect(() => {
      this.employees = this.studioEmployeeStore.employees() ?? [];
    });

    effect(() => {
      this.allTags = this.customerTagStore.items() ?? [];
      this.init();
    });

    effect(() => {
      const as = this.studioStore.getActive();
      if (as) this.studio = as;
    });
  }

  private async init() {
    this.editMode = this.dialogData?.editMode ?? false;
    this.customers = this.dialogData?.customers ?? [];
    await this.loadBooking();
    this.initCustomer();
  }

  private initCustomer() {
    const customer = this.customers.find(
      (c) => c.id === this.booking?.customerId,
    );
    if (!customer) return;
    this.customer = customer;
    const tagOfCustomers = customer?.tags?.map((t) => t.tagId);
    this.customerTags = this.allTags.filter((t) =>
      tagOfCustomers?.includes(t.id),
    );
  }

  public async loadBooking() {
    try {
      if (this.dialogData?.bookingId) {
        const booking: any = await firstValueFrom(
          this.bookingService.getBookingById(this.dialogData?.bookingId),
        );
        if (booking?.length) this.booking = booking[0];
        this.loadBookingTypes();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async loadBookingTypes() {
    if (!this.studio) {
      this.notification.showGeneralError();
      return;
    }
    this.bookingType = await this.bookingTypeService.getById(
      this.studio.id,
      this.booking.bookingTypeId,
    );
  }

  onCancelBooking() {
    if (!this.booking || this.isCancelled) {
      this.notification.showWarnResponse(
        'Administration.Booking.BookingNotFoundOrCancelled',
      );
      return;
    }
    const dialog = this.dialog.open(BookingCancelConfirmationComponent, {
      data: {
        title: this.transloco.translate('Client.CancelBooking'),
        description: this.transloco.translate(
          'Administration.Booking.CancelBookingDescription',
        ),
      },
    });
    dialog.afterClosed().subscribe((res: any) => {
      if (!res) return;
      const { result, sendEmailNotification } = res;
      if (result)
        this.clientBookingService
          .cancelBooking(this.booking.id, sendEmailNotification)
          .subscribe(() => {
            this.dirty$.next(true);
            this.notification.showSaved();
            this.dialogRef.close({ remove: this.booking.id });
          });
    });
  }

  public onCopyId() {
    this.notification.show('Common.Copied');
  }

  onTimeChanged() {
    this.dirty$.next(true);
    this.loadBooking();
  }

  public onNotesChanged() {
    this.dirty$.next(true);
    this.loadBooking();
  }

  public onEmployeeChanged(event: { employeeId: string; bookingId: string }) {
    this.dirty$.next(true);
    this.dialogRef.close({ remove: event.bookingId });
  }

  protected onOpenCustomer() {
    const d = this.dialog.open(CustomersCreateEditComponent, {
      data: {
        customer: this.customer,
        storeTags: this.allTags,
      },
      width: '90vw',
    });

    d.componentInstance.customerUpdated$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((customer: Customer) => {
        this.customers = this.customers.map((v: Customer) => {
          if (v.id === customer.id) return customer;
          return v;
        });
        this.initCustomer();
        this.dirty$.next(true);
      });
  }
}
