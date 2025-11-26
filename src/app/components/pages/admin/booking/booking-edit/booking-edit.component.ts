import { ClipboardModule } from '@angular/cdk/clipboard';
import { Component, effect, inject, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { firstValueFrom, Subject } from 'rxjs';
import { AppModule } from '../../../../../app.module';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { formatDate } from '../../../../../helper/datetime.helper';
import { BookingType } from '../../../../../models/booking-type.model';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { BookingService } from '../../../../../services/booking.service';
import { ClientBookingService } from '../../../../../services/client-booking.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { StudioEmployeeStore } from '../../../../../services/studio-employee.store';
import { BookingCancelConfirmationComponent } from './booking-cancel-confirmation/booking-cancel-confirmation.component';
import { BookingEditTimeComponent } from './booking-edit-time/booking-edit-time.component';
import { EditNoteComponent } from './edit-note/edit-note.component';
import { BookingEditEmployeeComponent } from './booking-edit-employee/booking-edit-employee.component';
import { UserRelationship } from '../../../../../services/studio-employee.service';

@Component({
  selector: 'app-booking-edit',
  imports: [
    AppModule,
    TimeFormatPipePipe,
    ClipboardModule,
    EditNoteComponent,
    BookingEditTimeComponent,
    BookingEditEmployeeComponent,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './booking-edit.component.html',
  styleUrl: './booking-edit.component.scss',
})
export class BookingEditComponent implements OnInit {
  SYMBOL = SYMBOL;
  dialogData = inject(MAT_DIALOG_DATA);
  studioEmployeeStore = inject(StudioEmployeeStore);
  bookingService = inject(BookingService);
  clientBookingService = inject(ClientBookingService);
  bookingTypeService = inject(BookingTypeService);
  notification = inject(NotificationService);
  deviceService = inject(DeviceService);
  fb = inject(FormBuilder);
  dialogRef = inject(MatDialogRef);
  dialog = inject(MatDialog);

  booking: any;
  bookingType!: BookingType;
  employees!: UserRelationship[];
  editMode = false;
  editTime = false;
  editEmployee = false;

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
      `${start.getUTCDate() == end.getUTCDate() ? '' : 'dd.MM.yyyy'} HH:mm`
    );

    return `${startStr} to ${endStr}`;
  }

  get bookedAt() {
    if (!this.booking?.createdAt) return '';
    return `${formatDate(
      new Date(this.booking.createdAt),
      'dd.MM.yyyy, HH:mm'
    )}`;
  }

  get bookedBy() {
    if (!this.booking?.createdBy) return '';
    const em = this.employees.find((e) => e.id === this.booking?.createdBy);
    if (!em) return '';
    return em.name;
  }

  constructor() {
    effect(() => {
      this.employees = this.studioEmployeeStore.employees() ?? [];
    });
  }

  ngOnInit() {
    this.editMode = this.dialogData?.editMode ?? false;
    this.loadBooking();
  }

  public async loadBooking() {
    try {
      if (this.dialogData?.bookingId) {
        const booking: any = await firstValueFrom(
          this.bookingService.getBookingById(this.dialogData?.bookingId)
        );
        if (booking?.length) this.booking = booking[0];
        this.loadBookingTypes();
      }
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private async loadBookingTypes() {
    this.bookingType = await this.bookingTypeService.getById(
      this.booking.bookingTypeId
    );
  }

  onCancelBooking() {
    if (!this.booking || this.isCancelled) {
      this.notification.showWarnResponse(
        'Booking not found or already cancelled'
      );
      return;
    }
    const dialog = this.dialog.open(BookingCancelConfirmationComponent, {
      data: {
        title: 'Cancel booking',
        description: 'Are you sure you want to cancel this booking?',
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
    this.notification.show('Copied');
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
}
