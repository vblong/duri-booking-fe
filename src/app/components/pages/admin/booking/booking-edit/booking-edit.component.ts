import { DialogRef } from '@angular/cdk/dialog';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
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
import { BookingCancelConfirmationComponent } from './booking-cancel-confirmation/booking-cancel-confirmation.component';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { EditNoteComponent } from './edit-note/edit-note.component';

@Component({
  selector: 'app-booking-edit',
  imports: [AppModule, TimeFormatPipePipe, ClipboardModule, EditNoteComponent],
  providers: [provideNativeDateAdapter()],
  templateUrl: './booking-edit.component.html',
  styleUrl: './booking-edit.component.scss',
})
export class BookingEditComponent implements OnInit {
  SYMBOL = SYMBOL;
  dialogData = inject(MAT_DIALOG_DATA);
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
  editMode = false;
  form = this.fb.group({
    date: new FormControl(new Date()),
    time: new FormControl(new Date()),
    sendNotification: new FormControl(true),
  });
  public dateControl = this.form.get('date');
  public timeControl = this.form.get('time');

  get isNormalBooking() {
    return !this.bookingType?.internal;
  }
  get isCancelled() {
    return this.booking?.status === 'cancel';
  }
  get bookingDurationText() {
    if (!this.booking) return '';
    const start = new Date(this.booking.bookingTime);
    const end = new Date(this.booking.bookingEndTime);
    return `${formatDate(start, 'dd.MM.yyyy, HH:mm')} to ${formatDate(
      end,
      'HH:mm'
    )}`;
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
        this.mapBookingDateTime();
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

  private mapBookingDateTime() {
    if (!this.booking) return;
    const dateString = this.booking.bookingTime;
    const date = new Date(dateString.replace(' ', 'T'));
    this.dateControl?.patchValue(date);
    this.timeControl?.patchValue(date);
  }

  public async onSave() {
    if (!this.booking) return;
    if (
      this.dateControl?.value instanceof Date &&
      this.timeControl?.value instanceof Date
    ) {
      const day = this.dateControl?.value.getDate();
      const month = this.dateControl?.value.getMonth();
      const year = this.dateControl?.value.getFullYear();
      const hour = this.timeControl?.value.getHours();
      const minutes = this.timeControl?.value.getMinutes();
      const saveDate = new Date(year, month, day, hour, minutes);
      try {
        await this.clientBookingService.editBookingTimeAdmin(this.booking.id, {
          bookingTime: formatDate(saveDate, 'dd.MM.yyyy HH:mm'),
          bookingDurationInMinutes: this.booking.bookingDurationInMinutes,
          sendNotification: this.form.get('sendNotification')?.value ?? true,
        });
        this.notification.showSaved();
        this.dialogRef.close(true);
      } catch (err) {
        this.notification.showHttpErrorResponse(err);
        this.dialogRef.close(false);
      }
    }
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
      const { result, sendEmailNotification } = res;
      if (result)
        this.clientBookingService
          .cancelBooking(this.booking.id, sendEmailNotification)
          .subscribe(() => {
            this.notification.showSaved();
            this.dialogRef.close({ remove: this.booking.id });
          });
    });
  }

  public onCopyId() {
    this.notification.show('Copied');
  }

  public onNotesChanged() {
    this.loadBooking();
  }
}
